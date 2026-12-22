import asyncio
import hashlib
import hmac
import logging
import secrets
import smtplib
import ssl
import uuid
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from email.utils import formataddr

from urllib.parse import quote, unquote

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, Response, status
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator
from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from ..admin_auth import hash_password, verify_password, hash_session_token, new_session_token
from ..config import Settings, get_settings
from ..case_helpers import activity_payload, client_intake, client_service, document_payload, message_payload
from ..db import get_session
from .. import documents as docs
from ..notify import notify_client_message, notify_client_password_changed, notify_document_uploaded
from ..models import CaseActivity, CaseDocument, CaseMessage, Client, ClientLoginCode, ClientSession, Intake
from ..schemas import (
    CaseActivityOut,
    CaseDocumentOut,
    CaseMessageIn,
    CaseMessageOut,
    ClientPortalOut,
    ClientSubmissionOut,
    looks_sensitive,
)
from ..security import client_ip, limiter, require_internal_token

log = logging.getLogger("nri360.client_auth")
router = APIRouter(prefix="/v1/client", tags=["client portal"], dependencies=[Depends(require_internal_token)])

SESSION_COOKIE = "nri360_client_session"
SESSION_TTL_SECONDS = 30 * 24 * 60 * 60
CODE_TTL_SECONDS = 10 * 60
MAX_CODE_ATTEMPTS = 5
MAX_PASSWORD_ATTEMPTS = 5
PASSWORD_LOCK = timedelta(minutes=15)
MIN_PASSWORD_LENGTH = 10
BAD_LOGIN = "Incorrect email or password. If you forgot it, sign in with an email code instead."
# Verified against when the account or password does not exist, so response time does not reveal which emails exist.
_DUMMY_HASH = hash_password("not-a-real-password-for-timing")


class ClientCodeRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    email: EmailStr

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.lower()


class ClientCodeVerify(ClientCodeRequest):
    code: str = Field(pattern=r"^\d{6}$")


class ClientPasswordLogin(ClientCodeRequest):
    password: str = Field(min_length=1, max_length=128)


class ClientPasswordSet(BaseModel):
    model_config = ConfigDict(extra="forbid")

    password: str = Field(min_length=MIN_PASSWORD_LENGTH, max_length=128)


class CodeRequestAccepted(BaseModel):
    message: str


def code_digest(email: str, code: str, secret: str) -> str:
    return hmac.new(
        secret.encode(),
        f"nri360-client-login-v1:{email}:{code}".encode(),
        hashlib.sha256,
    ).hexdigest()


def send_client_login_code(email: str, code: str, settings: Settings) -> None:
    if not settings.smtp_host or not settings.smtp_from_email:
        raise RuntimeError("Client email delivery is not configured")
    if bool(settings.smtp_username) != bool(settings.smtp_password):
        raise RuntimeError("Both SMTP username and password must be configured")

    message = EmailMessage()
    message["Subject"] = "Your NRI360 sign-in code"
    message["From"] = formataddr((settings.smtp_from_name, settings.smtp_from_email))
    message["To"] = email
    message.set_content(
        f"Your NRI360 client portal sign-in code is {code}.\n\n"
        f"It expires in 10 minutes. If you did not request this code, you can ignore this email."
    )

    context = ssl.create_default_context()
    if settings.smtp_use_ssl:
        with smtplib.SMTP_SSL(settings.smtp_host, settings.smtp_port, context=context, timeout=10) as smtp:
            if settings.smtp_username:
                smtp.login(settings.smtp_username, settings.smtp_password)
            smtp.send_message(message)
    else:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as smtp:
            smtp.starttls(context=context)
            if settings.smtp_username:
                smtp.login(settings.smtp_username, settings.smtp_password)
            smtp.send_message(message)


async def require_current_client(
    request: Request,
    session: AsyncSession = Depends(get_session),
) -> Client:
    token = request.cookies.get(SESSION_COOKIE)
    if not token:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Sign in required")
    record = (
        await session.execute(
            select(ClientSession)
            .where(
                ClientSession.token_hash == hash_session_token(token),
                ClientSession.expires_at > datetime.now(timezone.utc),
            )
        )
    ).scalar_one_or_none()
    if record is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Session expired")
    client = await session.get(Client, record.client_id)
    if client is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Client account not found")
    return client


async def _start_session(session: AsyncSession, response: Response, client: Client, settings: Settings, now: datetime) -> None:
    """Create a browser session for the client, commit, and set the cookie."""
    token = new_session_token()
    session.add(
        ClientSession(
            client_id=client.id,
            token_hash=hash_session_token(token),
            expires_at=now + timedelta(seconds=SESSION_TTL_SECONDS),
        )
    )
    await session.commit()
    response.set_cookie(
        key=SESSION_COOKIE,
        value=token,
        max_age=SESSION_TTL_SECONDS,
        httponly=True,
        secure=settings.is_production,
        samesite="lax",
        path="/api/client",
    )


@router.post("/auth/request-code", response_model=CodeRequestAccepted, status_code=202)
async def request_code(
    body: ClientCodeRequest,
    request: Request,
    session: AsyncSession = Depends(get_session),
):
    email = str(body.email).lower()
    ip = client_ip(request)
    if not limiter.allow(f"client-code-request:ip:{ip}") or not limiter.allow(f"client-code-request:email:{email}"):
        raise HTTPException(429, "Too many sign-in requests. Please try again later.")

    settings = get_settings()
    if len(settings.client_auth_secret) < 32 or not settings.smtp_host or not settings.smtp_from_email:
        raise HTTPException(503, "Client sign-in is not configured yet. Please contact NRI360.")

    client = (await session.execute(select(Client).where(Client.email == email))).scalar_one_or_none()
    accepted = "If an account exists for this email, a sign-in code has been sent."
    if client is None:
        return CodeRequestAccepted(message=accepted)

    code = f"{secrets.randbelow(1_000_000):06d}"
    record = ClientLoginCode(
        client_id=client.id,
        code_hash=code_digest(email, code, settings.client_auth_secret),
        expires_at=datetime.now(timezone.utc) + timedelta(seconds=CODE_TTL_SECONDS),
    )
    await session.execute(delete(ClientLoginCode).where(ClientLoginCode.client_id == client.id))
    session.add(record)
    await session.commit()

    try:
        await asyncio.to_thread(send_client_login_code, email, code, settings)
    except (OSError, RuntimeError, smtplib.SMTPException, ValueError):
        log.exception("Client sign-in email delivery failed")
        await session.execute(delete(ClientLoginCode).where(ClientLoginCode.id == record.id))
        await session.commit()
        raise HTTPException(503, "We could not send a sign-in code. Please try again later.")
    return CodeRequestAccepted(message=accepted)


@router.post("/auth/verify-code", response_model=ClientPortalOut)
async def verify_code(
    body: ClientCodeVerify,
    request: Request,
    response: Response,
    session: AsyncSession = Depends(get_session),
):
    email = str(body.email).lower()
    ip = client_ip(request)
    if not limiter.allow(f"client-code-verify:ip:{ip}") or not limiter.allow(f"client-code-verify:email:{email}"):
        raise HTTPException(429, "Too many verification attempts. Please try again later.")

    client = (await session.execute(select(Client).where(Client.email == email))).scalar_one_or_none()
    record = None
    if client is not None:
        record = (
            await session.execute(
                select(ClientLoginCode)
                .where(ClientLoginCode.client_id == client.id)
                .order_by(ClientLoginCode.created_at.desc())
            )
        ).scalars().first()

    now = datetime.now(timezone.utc)
    expires_at = record.expires_at if record else None
    if expires_at is not None and expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    valid_record = (
        client is not None
        and record is not None
        and record.attempts < MAX_CODE_ATTEMPTS
        and expires_at is not None
        and expires_at > now
    )
    settings = get_settings()
    expected_hash = code_digest(email, body.code, settings.client_auth_secret or "unconfigured")
    if not valid_record or not hmac.compare_digest(record.code_hash, expected_hash):
        if valid_record and record is not None:
            record.attempts += 1
            if record.attempts >= MAX_CODE_ATTEMPTS:
                await session.delete(record)
            await session.commit()
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid or expired sign-in code")

    await session.delete(record)
    await _start_session(session, response, client, settings, now)
    return client


@router.post("/auth/login-password", response_model=ClientPortalOut)
async def login_with_password(
    body: ClientPasswordLogin,
    request: Request,
    response: Response,
    session: AsyncSession = Depends(get_session),
):
    email = str(body.email).lower()
    ip = client_ip(request)
    if not limiter.allow(f"client-password:ip:{ip}") or not limiter.allow(f"client-password:email:{email}"):
        raise HTTPException(429, "Too many sign-in attempts. Please wait a few minutes, or sign in with an email code instead.")

    client = (await session.execute(select(Client).where(Client.email == email))).scalar_one_or_none()
    now = datetime.now(timezone.utc)
    locked_until = client.password_locked_until if client else None
    if locked_until is not None and locked_until.tzinfo is None:
        locked_until = locked_until.replace(tzinfo=timezone.utc)
    locked = locked_until is not None and locked_until > now

    stored = client.password_hash if client and client.password_hash and not locked else None
    ok = await asyncio.to_thread(verify_password, body.password, stored or _DUMMY_HASH) and stored is not None
    if not ok:
        if client is not None and client.password_hash and not locked:
            client.password_failed_attempts += 1
            if client.password_failed_attempts >= MAX_PASSWORD_ATTEMPTS:
                client.password_locked_until = now + PASSWORD_LOCK
                client.password_failed_attempts = 0
            await session.commit()
        # Same answer whether the email is unknown, has no password, is locked or the password is wrong.
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, BAD_LOGIN)

    client.password_failed_attempts = 0
    client.password_locked_until = None
    await _start_session(session, response, client, get_settings(), now)
    return client


@router.post("/auth/set-password", response_model=ClientPortalOut)
async def set_password(
    body: ClientPasswordSet,
    request: Request,
    background: BackgroundTasks,
    client: Client = Depends(require_current_client),
    session: AsyncSession = Depends(get_session),
):
    """Create or change the portal password. Being signed in (by email code or password) is the proof of identity,
    which is also how a forgotten password is reset."""
    if not limiter.allow(f"client-set-password:{client.id}"):
        raise HTTPException(429, "Too many attempts. Please try again later.")
    if body.password.strip().lower() == client.email.lower():
        raise HTTPException(422, "Choose a password that is different from your email address")
    client.password_hash = await asyncio.to_thread(hash_password, body.password)
    client.password_failed_attempts = 0
    client.password_locked_until = None
    # Sign every other device out, keep this one.
    token = request.cookies.get(SESSION_COOKIE)
    current_hash = hash_session_token(token) if token else ""
    await session.execute(
        delete(ClientSession).where(ClientSession.client_id == client.id, ClientSession.token_hash != current_hash)
    )
    await session.commit()
    background.add_task(notify_client_password_changed, name=client.name, email=client.email)
    return client


@router.get("/auth/me", response_model=ClientPortalOut)
async def current_client(client: Client = Depends(require_current_client)):
    return client


@router.post("/auth/logout", status_code=204)
async def client_logout(
    request: Request,
    response: Response,
    session: AsyncSession = Depends(get_session),
):
    token = request.cookies.get(SESSION_COOKIE)
    if token:
        await session.execute(delete(ClientSession).where(ClientSession.token_hash == hash_session_token(token)))
        await session.commit()
    response.delete_cookie(
        key=SESSION_COOKIE,
        httponly=True,
        secure=get_settings().is_production,
        samesite="lax",
        path="/api/client",
    )


@router.get("/submissions", response_model=list[ClientSubmissionOut])
async def client_submissions(
    client: Client = Depends(require_current_client),
    session: AsyncSession = Depends(get_session),
):
    result = await session.execute(
        select(Intake)
        .where(Intake.client_id == client.id)
        .order_by(Intake.created_at.desc())
    )
    return result.scalars().all()


@router.get("/submissions/{intake_id}/activity", response_model=list[CaseActivityOut])
async def client_case_activity(
    intake_id: uuid.UUID,
    client: Client = Depends(require_current_client),
    session: AsyncSession = Depends(get_session),
):
    await client_intake(session, intake_id, client)
    result = await session.execute(
        select(CaseActivity)
        .options(selectinload(CaseActivity.actor_admin))
        .where(CaseActivity.intake_id == intake_id, CaseActivity.client_id == client.id)
        .order_by(CaseActivity.created_at.asc())
    )
    return [activity_payload(item) for item in result.scalars().all()]


@router.get(
    "/submissions/{intake_id}/services/{service_request_id}/messages",
    response_model=list[CaseMessageOut],
)
async def client_service_messages(
    intake_id: uuid.UUID,
    service_request_id: uuid.UUID,
    limit: int = 200,
    offset: int = 0,
    client: Client = Depends(require_current_client),
    session: AsyncSession = Depends(get_session),
):
    if limit < 1 or limit > 500 or offset < 0:
        raise HTTPException(422, "Invalid message pagination")
    _, service_request = await client_service(session, intake_id, service_request_id, client)
    result = await session.execute(
        select(CaseMessage)
        .options(selectinload(CaseMessage.sender_admin), selectinload(CaseMessage.sender_client))
        .where(CaseMessage.intake_service_id == service_request.id)
        .order_by(CaseMessage.created_at.asc())
        .limit(limit)
        .offset(offset)
    )
    return [message_payload(item) for item in result.scalars().all()]


@router.post(
    "/submissions/{intake_id}/services/{service_request_id}/messages",
    response_model=CaseMessageOut,
    status_code=201,
)
async def client_post_service_message(
    intake_id: uuid.UUID,
    service_request_id: uuid.UUID,
    body: CaseMessageIn,
    request: Request,
    background: BackgroundTasks,
    client: Client = Depends(require_current_client),
    session: AsyncSession = Depends(get_session),
):
    _, service_request = await client_service(session, intake_id, service_request_id, client)
    if service_request.approval_status != "approved":
        raise HTTPException(409, "Messaging is available after this service request is approved")
    if looks_sensitive(body.body):
        raise HTTPException(422, "Remove ID, card or account numbers from this message")
    if not limiter.allow(f"case-message:client:{client.id}:{client_ip(request)}"):
        raise HTTPException(429, "Too many messages. Please try again later.")

    message = CaseMessage(
        intake_service_id=service_request.id,
        sender_role="client",
        sender_client_id=client.id,
        body=body.body,
        created_at=datetime.now(timezone.utc),
    )
    session.add(message)
    await session.commit()
    background.add_task(notify_client_message, name=client.name, service=service_request.service)
    result = await session.execute(
        select(CaseMessage)
        .options(selectinload(CaseMessage.sender_admin), selectinload(CaseMessage.sender_client))
        .where(CaseMessage.id == message.id)
    )
    return message_payload(result.scalar_one())



# ---- documents -------------------------------------------------------------------------------------------------

async def read_upload_body(request: Request) -> bytes:
    """Read the raw upload, refusing as soon as it is over the size limit."""
    declared = request.headers.get("content-length")
    if declared and declared.isdigit() and int(declared) > docs.MAX_BYTES + 1024:
        raise HTTPException(413, f"The file is too large. The limit is {docs.MAX_BYTES // (1024 * 1024)} MB.")
    chunks, total = [], 0
    async for chunk in request.stream():
        total += len(chunk)
        if total > docs.MAX_BYTES:
            raise HTTPException(413, f"The file is too large. The limit is {docs.MAX_BYTES // (1024 * 1024)} MB.")
        chunks.append(chunk)
    return b"".join(chunks)


def download_response(document: CaseDocument, data: bytes) -> Response:
    safe = docs.clean_filename(document.original_name) or "document"
    return Response(
        content=data,
        media_type=document.content_type,
        headers={
            "Content-Disposition": "attachment; filename*=UTF-8''" + quote(safe),
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "no-store",
            "Content-Security-Policy": "default-src 'none'; sandbox",
        },
    )


@router.get(
    "/submissions/{intake_id}/services/{service_request_id}/documents",
    response_model=list[CaseDocumentOut],
)
async def client_list_documents(
    intake_id: uuid.UUID,
    service_request_id: uuid.UUID,
    client: Client = Depends(require_current_client),
    session: AsyncSession = Depends(get_session),
):
    _, service_request = await client_service(session, intake_id, service_request_id, client)
    rows = (await session.execute(
        select(CaseDocument).where(CaseDocument.intake_service_id == service_request.id).order_by(CaseDocument.created_at.asc())
    )).scalars().all()
    return [document_payload(row) for row in rows]


@router.post(
    "/submissions/{intake_id}/services/{service_request_id}/documents",
    response_model=CaseDocumentOut,
    status_code=201,
)
async def client_upload_document(
    intake_id: uuid.UUID,
    service_request_id: uuid.UUID,
    request: Request,
    background: BackgroundTasks,
    client: Client = Depends(require_current_client),
    session: AsyncSession = Depends(get_session),
):
    intake, service_request = await client_service(session, intake_id, service_request_id, client)
    if service_request.approval_status != "approved":
        raise HTTPException(409, "Document upload is available after this service request is approved")

    now = datetime.now(timezone.utc)
    recent = (await session.execute(
        select(func.count()).select_from(CaseDocument).where(
            CaseDocument.uploaded_by_client_id == client.id, CaseDocument.created_at > now - timedelta(minutes=10)
        )
    )).scalar_one()
    if recent >= docs.MAX_UPLOADS_PER_10_MIN:
        raise HTTPException(429, "Too many uploads. Please try again in a few minutes.")
    existing = (await session.execute(
        select(func.count()).select_from(CaseDocument).where(CaseDocument.intake_service_id == service_request.id)
    )).scalar_one()
    if existing >= docs.MAX_FILES_PER_SERVICE:
        raise HTTPException(409, f"You can upload up to {docs.MAX_FILES_PER_SERVICE} documents for one service.")

    data = await read_upload_body(request)
    name, content_type = docs.validate(unquote(request.headers.get("x-file-name", "")), data)
    storage_name, digest = await asyncio.to_thread(docs.store, data)
    document = CaseDocument(
        intake_service_id=service_request.id, uploaded_by_client_id=client.id, original_name=name,
        content_type=content_type, size_bytes=len(data), sha256=digest, storage_name=storage_name,
    )
    session.add(document)
    session.add(CaseActivity(
        client_id=client.id, intake_id=intake.id, intake_service_id=service_request.id, actor_role="client",
        event_type="document_uploaded", summary=f"{client.name} uploaded {name}", changes={},
    ))
    try:
        await session.commit()
    except Exception:
        await asyncio.to_thread(docs.remove, storage_name)
        raise
    if recent == 0:  # one alert for a batch of uploads
        background.add_task(notify_document_uploaded, name=client.name, service=service_request.service)
    return document_payload(document)


async def _client_document(session, intake_id, service_request_id, document_id, client):
    _, service_request = await client_service(session, intake_id, service_request_id, client)
    document = (await session.execute(
        select(CaseDocument).where(CaseDocument.id == document_id, CaseDocument.intake_service_id == service_request.id)
    )).scalar_one_or_none()
    if document is None:
        raise HTTPException(404, "Document not found")
    return service_request, document


@router.get("/submissions/{intake_id}/services/{service_request_id}/documents/{document_id}/download")
async def client_download_document(
    intake_id: uuid.UUID,
    service_request_id: uuid.UUID,
    document_id: uuid.UUID,
    client: Client = Depends(require_current_client),
    session: AsyncSession = Depends(get_session),
):
    _, document = await _client_document(session, intake_id, service_request_id, document_id, client)
    return download_response(document, await asyncio.to_thread(docs.load, document.storage_name))


@router.delete("/submissions/{intake_id}/services/{service_request_id}/documents/{document_id}", status_code=204)
async def client_delete_document(
    intake_id: uuid.UUID,
    service_request_id: uuid.UUID,
    document_id: uuid.UUID,
    client: Client = Depends(require_current_client),
    session: AsyncSession = Depends(get_session),
):
    service_request, document = await _client_document(session, intake_id, service_request_id, document_id, client)
    session.add(CaseActivity(
        client_id=client.id, intake_id=intake_id, intake_service_id=service_request.id, actor_role="client",
        event_type="document_deleted", summary=f"{client.name} removed {document.original_name}", changes={},
    ))
    storage_name = document.storage_name
    await session.delete(document)
    await session.commit()
    await asyncio.to_thread(docs.remove, storage_name)
