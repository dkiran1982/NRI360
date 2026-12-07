import base64
import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from .db import get_session
from .models import AdminSession, AdminUser
from .security import require_internal_token

SESSION_COOKIE = "nri360_admin_session"
SESSION_TTL_SECONDS = 8 * 60 * 60
_SCRYPT_N = 2**14
_SCRYPT_R = 8
_SCRYPT_P = 1


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.scrypt(
        password.encode(),
        salt=salt,
        n=_SCRYPT_N,
        r=_SCRYPT_R,
        p=_SCRYPT_P,
        dklen=64,
        maxmem=64 * 1024 * 1024,
    )
    return "scrypt${}${}${}${}${}".format(
        _SCRYPT_N,
        _SCRYPT_R,
        _SCRYPT_P,
        base64.urlsafe_b64encode(salt).decode(),
        base64.urlsafe_b64encode(digest).decode(),
    )


def verify_password(password: str, encoded_hash: str) -> bool:
    try:
        algorithm, n, r, p, salt_text, digest_text = encoded_hash.split("$")
        if algorithm != "scrypt" or (int(n), int(r), int(p)) != (_SCRYPT_N, _SCRYPT_R, _SCRYPT_P):
            return False
        salt = base64.urlsafe_b64decode(salt_text)
        expected = base64.urlsafe_b64decode(digest_text)
        if len(salt) != 16 or len(expected) != 64:
            return False
        actual = hashlib.scrypt(
            password.encode(),
            salt=salt,
            n=_SCRYPT_N,
            r=_SCRYPT_R,
            p=_SCRYPT_P,
            dklen=64,
            maxmem=64 * 1024 * 1024,
        )
        return hmac.compare_digest(actual, expected)
    except (ValueError, TypeError):
        return False


def new_session_token() -> str:
    return secrets.token_urlsafe(32)


def hash_session_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


async def require_current_admin(
    request: Request,
    session: AsyncSession = Depends(get_session),
    _: None = Depends(require_internal_token),
) -> AdminUser:
    token = request.cookies.get(SESSION_COOKIE)
    if not token:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Sign in required")
    record = (
        await session.execute(
            select(AdminSession)
            .options(joinedload(AdminSession.admin))
            .where(
                AdminSession.token_hash == hash_session_token(token),
                AdminSession.expires_at > datetime.now(timezone.utc),
            )
        )
    ).scalar_one_or_none()
    if record is None or not record.admin.is_active:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Session expired or revoked")
    return record.admin


async def require_owner(
    admin: AdminUser = Depends(require_current_admin),
) -> AdminUser:
    if admin.role != "owner":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Owner access required")
    return admin


async def require_vertical_manager(
    admin: AdminUser = Depends(require_current_admin),
) -> AdminUser:
    if admin.role not in {"owner", "super_user"}:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Owner or super user access required")
    return admin


def session_expiration() -> datetime:
    return datetime.now(timezone.utc) + timedelta(seconds=SESSION_TTL_SECONDS)
