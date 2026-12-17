import asyncio
import uuid
from datetime import datetime, timedelta, timezone
from typing import Literal

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, Request
from sqlalchemy import and_, delete, func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from ..access import managed_services
from .. import documents as docs
from ..notify import notify_client_of_reply, notify_service_decision
from ..admin_auth import require_current_admin
from ..case_helpers import (
    SERVICE_DETAILS,
    activity_payload,
    admin_intake,
    admin_service,
    consultation_payload,
    document_payload,
    message_payload,
)
from ..db import get_session
from ..models import (
    CaseDocument,
    AdminUser,
    CaseActivity,
    CaseMessage,
    Client,
    ClientLoginCode,
    ClientSession,
    Intake,
    IntakeService,
)
from ..schemas import (
    CaseActivityOut,
    CaseDocumentOut,
    CaseMessageIn,
    CaseMessageOut,
    ConsultationOut,
    ConsultationUpdate,
    IntakeStatus,
    ServiceDecisionIn,
    ServiceWorkflowStatusIn,
    looks_sensitive,
)
from ..security import client_ip, limiter

router = APIRouter(prefix="/v1/admin/consultations", tags=["admin consultations"])


@router.get("", response_model=list[ConsultationOut])
async def list_consultation_requests(
    status: Literal["new", "contacted", "qualified", "closed"] | None = None,
    workflow_status: IntakeStatus | None = None,
    approval_status: Literal["pending", "approved", "rejected"] | None = None,
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    session: AsyncSession = Depends(get_session),
    admin: AdminUser = Depends(require_current_admin),
):
    services = managed_services(admin)
    if not services:
        return []

    query = (
        select(Intake)
        .options(selectinload(Intake.client), selectinload(Intake.services))
        .order_by(Intake.created_at.desc())
    )
    if status:
        query = query.where(Intake.status == status)
    service_filter = IntakeService.service.in_(services)
    if approval_status:
        service_filter = and_(service_filter, IntakeService.approval_status == approval_status)
    if workflow_status:
        service_filter = and_(service_filter, IntakeService.workflow_status == workflow_status)
    query = query.where(Intake.services.any(service_filter))
    result = await session.execute(query.limit(limit).offset(offset))
    return [
        consultation_payload(
            intake,
            [item for item in intake.services if item.service in services],
        )
        for intake in result.scalars().all()
    ]


@router.get("/{intake_id}/activity", response_model=list[CaseActivityOut])
async def list_case_activity(
    intake_id: uuid.UUID,
    session: AsyncSession = Depends(get_session),
    admin: AdminUser = Depends(require_current_admin),
):
    _, visible_services = await admin_intake(session, intake_id, admin)
    service_ids = [item.id for item in visible_services]
    query = (
        select(CaseActivity)
        .options(selectinload(CaseActivity.actor_admin))
        .where(
            CaseActivity.intake_id == intake_id,
            or_(
                CaseActivity.intake_service_id.is_(None),
                CaseActivity.intake_service_id.in_(service_ids),
            ),
        )
        .order_by(CaseActivity.created_at.asc())
    )
    result = await session.execute(query)
    return [activity_payload(item) for item in result.scalars().all()]


@router.patch("/{intake_id}", response_model=ConsultationOut)
async def update_consultation(
    intake_id: uuid.UUID,
    body: ConsultationUpdate,
    session: AsyncSession = Depends(get_session),
    admin: AdminUser = Depends(require_current_admin),
):
    intake, visible_services = await admin_intake(session, intake_id, admin)
    audit_entries: list[CaseActivity] = []

    if body.profile is not None:
        profile_changes: dict[str, dict[str, str]] = {}
        values = body.profile.model_dump(exclude_unset=True)
        if "email" in values:
            values["email"] = str(values["email"]).lower()
            existing = await session.scalar(
                select(Client.id).where(Client.email == values["email"], Client.id != intake.client.id)
            )
            if existing is not None:
                raise HTTPException(409, "That email address is already associated with another client")

        for field, value in values.items():
            previous = getattr(intake.client, field)
            if previous != value:
                profile_changes[field] = {"before": previous, "after": value}
                setattr(intake.client, field, value)

        if profile_changes:
            audit_entries.append(
                CaseActivity(
                    client_id=intake.client_id,
                    intake_id=intake.id,
                    actor_role=admin.role,
                    actor_admin_id=admin.id,
                    event_type="profile_updated",
                    summary=f"{admin.display_name} updated the client profile",
                    changes=profile_changes,
                )
            )
            if "email" in profile_changes:
                await session.execute(delete(ClientLoginCode).where(ClientLoginCode.client_id == intake.client_id))
                await session.execute(delete(ClientSession).where(ClientSession.client_id == intake.client_id))

    if body.request is not None:
        request_changes: dict[str, dict] = {}
        values = body.request.model_dump(exclude_unset=True)
        new_details = dict(intake.details)
        incoming_details = values.get("details")
        if incoming_details is not None:
            visible_detail_fields = set().union(
                *(SERVICE_DETAILS.get(item.service, set()) for item in visible_services)
            )
            if set(incoming_details) - visible_detail_fields:
                raise HTTPException(403, "You cannot edit request details for another service")
            for key, value in incoming_details.items():
                if value:
                    new_details[key] = value
                else:
                    new_details.pop(key, None)

        new_message = values.get("message", intake.message)
        sensitive_text = " ".join(
            [new_message, *[str(value) for value in new_details.values()]]
        )
        if looks_sensitive(sensitive_text):
            raise HTTPException(422, "Remove ID, card or account numbers before saving these request details")

        if incoming_details is not None:
            values["details"] = new_details
        for field, value in values.items():
            previous = getattr(intake, field)
            if previous != value:
                if field == "details":
                    keys = set(previous) | set(value)
                    diff = {
                        key: {"before": previous.get(key), "after": value.get(key)}
                        for key in keys
                        if previous.get(key) != value.get(key)
                    }
                    request_changes[field] = diff
                else:
                    request_changes[field] = {"before": previous, "after": value}
                setattr(intake, field, value)
        if request_changes:
            audit_entries.append(
                CaseActivity(
                    client_id=intake.client_id,
                    intake_id=intake.id,
                    actor_role=admin.role,
                    actor_admin_id=admin.id,
                    event_type="request_updated",
                    summary=f"{admin.display_name} updated the consultation request",
                    changes=request_changes,
                )
            )

    session.add_all(audit_entries)
    try:
        await session.commit()
    except IntegrityError as exc:
        await session.rollback()
        raise HTTPException(409, "Could not save the requested client changes") from exc
    return consultation_payload(intake, visible_services)


@router.patch("/{intake_id}/services/{service_request_id}/approval", response_model=ConsultationOut)
async def decide_service_request(
    intake_id: uuid.UUID,
    service_request_id: uuid.UUID,
    body: ServiceDecisionIn,
    background: BackgroundTasks,
    session: AsyncSession = Depends(get_session),
    admin: AdminUser = Depends(require_current_admin),
):
    intake, service_request = await admin_service(session, intake_id, service_request_id, admin)
    if body.reason and looks_sensitive(body.reason):
        raise HTTPException(422, "Remove ID, card or account numbers from the decision note")

    previous = service_request.approval_status
    if previous != body.approval_status:
        service_request.approval_status = body.approval_status
        summary = f"{admin.display_name} {body.approval_status} the {service_request.service} request"
        changes = {
            "approval_status": {"before": previous, "after": body.approval_status},
            **({"reason": body.reason} if body.reason else {}),
        }
        session.add(
            CaseActivity(
                client_id=intake.client_id,
                intake_id=intake.id,
                intake_service_id=service_request.id,
                actor_role=admin.role,
                actor_admin_id=admin.id,
                event_type=f"service_{body.approval_status}",
                summary=summary,
                changes=changes,
            )
        )
        await session.commit()
        await session.refresh(service_request)
        # Only when the decision actually changed, so re-saving the same choice never re-emails the client.
        background.add_task(
            notify_service_decision, name=intake.client.name, email=intake.client.email,
            service=service_request.service, decision=body.approval_status,
        )

    _, visible_services = await admin_intake(session, intake_id, admin)
    return consultation_payload(intake, visible_services)


@router.patch("/{intake_id}/services/{service_request_id}/status", response_model=ConsultationOut)
async def update_service_workflow_status(
    intake_id: uuid.UUID,
    service_request_id: uuid.UUID,
    body: ServiceWorkflowStatusIn,
    session: AsyncSession = Depends(get_session),
    admin: AdminUser = Depends(require_current_admin),
):
    intake, service_request = await admin_service(session, intake_id, service_request_id, admin)
    previous = service_request.workflow_status
    if previous != body.status:
        service_request.workflow_status = body.status
        session.add(
            CaseActivity(
                client_id=intake.client_id,
                intake_id=intake.id,
                intake_service_id=service_request.id,
                actor_role=admin.role,
                actor_admin_id=admin.id,
                event_type="service_status_updated",
                summary=f"{admin.display_name} updated the {service_request.service} request status",
                changes={"workflow_status": {"before": previous, "after": body.status}},
            )
        )
        await session.commit()

    _, visible_services = await admin_intake(session, intake_id, admin)
    return consultation_payload(intake, visible_services)


@router.get(
    "/{intake_id}/services/{service_request_id}/messages",
    response_model=list[CaseMessageOut],
)
async def list_service_messages(
    intake_id: uuid.UUID,
    service_request_id: uuid.UUID,
    limit: int = Query(200, ge=1, le=500),
    offset: int = Query(0, ge=0),
    session: AsyncSession = Depends(get_session),
    admin: AdminUser = Depends(require_current_admin),
):
    _, service_request = await admin_service(session, intake_id, service_request_id, admin)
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
    "/{intake_id}/services/{service_request_id}/messages",
    response_model=CaseMessageOut,
    status_code=201,
)
async def post_service_message(
    intake_id: uuid.UUID,
    service_request_id: uuid.UUID,
    body: CaseMessageIn,
    request: Request,
    background: BackgroundTasks,
    session: AsyncSession = Depends(get_session),
    admin: AdminUser = Depends(require_current_admin),
):
    intake, service_request = await admin_service(session, intake_id, service_request_id, admin)
    if service_request.approval_status != "approved":
        raise HTTPException(409, "Messaging is available after this service request is approved")
    if looks_sensitive(body.body):
        raise HTTPException(422, "Remove ID, card or account numbers from this message")
    if not limiter.allow(f"case-message:admin:{admin.id}:{client_ip(request)}"):
        raise HTTPException(429, "Too many messages. Please try again later.")

    message = CaseMessage(
        intake_service_id=service_request.id,
        sender_role=admin.role,
        sender_admin_id=admin.id,
        body=body.body,
        created_at=datetime.now(timezone.utc),
    )
    # Email the client about a staff reply, but at most once per 10 minutes per service so a run of messages is one email.
    recent_staff = (await session.execute(
        select(func.count()).select_from(CaseMessage).where(
            CaseMessage.intake_service_id == service_request.id,
            CaseMessage.sender_role != "client",
            CaseMessage.created_at > datetime.now(timezone.utc) - timedelta(minutes=10),
        )
    )).scalar_one()
    session.add(message)
    await session.commit()
    if recent_staff == 0:
        background.add_task(notify_client_of_reply, name=intake.client.name, email=intake.client.email, service=service_request.service)
    result = await session.execute(
        select(CaseMessage)
        .options(selectinload(CaseMessage.sender_admin), selectinload(CaseMessage.sender_client))
        .where(CaseMessage.id == message.id)
    )
    return message_payload(result.scalar_one())



@router.get(
    "/{intake_id}/services/{service_request_id}/documents",
    response_model=list[CaseDocumentOut],
)
async def admin_list_documents(
    intake_id: uuid.UUID,
    service_request_id: uuid.UUID,
    session: AsyncSession = Depends(get_session),
    admin: AdminUser = Depends(require_current_admin),
):
    _, service_request = await admin_service(session, intake_id, service_request_id, admin)
    rows = (await session.execute(
        select(CaseDocument).where(CaseDocument.intake_service_id == service_request.id).order_by(CaseDocument.created_at.asc())
    )).scalars().all()
    return [document_payload(row) for row in rows]


@router.get("/{intake_id}/services/{service_request_id}/documents/{document_id}/download")
async def admin_download_document(
    intake_id: uuid.UUID,
    service_request_id: uuid.UUID,
    document_id: uuid.UUID,
    session: AsyncSession = Depends(get_session),
    admin: AdminUser = Depends(require_current_admin),
):
    """Only admins whose scope includes this service can download. Every download is recorded in the case history."""
    from .client_auth import download_response

    intake, service_request = await admin_service(session, intake_id, service_request_id, admin)
    document = (await session.execute(
        select(CaseDocument).where(CaseDocument.id == document_id, CaseDocument.intake_service_id == service_request.id)
    )).scalar_one_or_none()
    if document is None:
        raise HTTPException(404, "Document not found")
    data = await asyncio.to_thread(docs.load, document.storage_name)
    session.add(CaseActivity(
        client_id=intake.client_id, intake_id=intake.id, intake_service_id=service_request.id,
        actor_role=admin.role, actor_admin_id=admin.id, event_type="document_downloaded",
        summary=f"{admin.display_name} downloaded {document.original_name}", changes={},
    ))
    await session.commit()
    return download_response(document, data)
