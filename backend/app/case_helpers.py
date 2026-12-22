import uuid

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from .access import can_manage_service
from .models import AdminUser, CaseActivity, CaseMessage, Client, Intake, IntakeService

SERVICE_DETAILS = {
    "admissions": {"admLevel", "admIntake", "admField"},
    "eb1a-profile-orchestration": {"eb1aField", "eb1aDegree"},
    "niw-profile-building": {"niwField", "niwStage"},
    "research-academic-projects": {"resArea", "resLevel"},
    "ivy-league-pathway": {"ivyLevel", "ivyFocus"},
    "property-rental": {"propCity", "propType"},
    "property-buy": {"propCity", "propType"},
    "property-sell": {"propCity", "propType"},
    "property-maintenance": {"propCity", "propType"},
}


async def admin_intake(
    session: AsyncSession,
    intake_id: uuid.UUID,
    admin: AdminUser,
) -> tuple[Intake, list[IntakeService]]:
    intake = (
        await session.execute(
            select(Intake)
            .options(selectinload(Intake.client), selectinload(Intake.services))
            .where(Intake.id == intake_id)
        )
    ).scalar_one_or_none()
    visible_services = [
        item for item in (intake.services if intake else [])
        if can_manage_service(admin, item.service)
    ]
    if intake is None or not visible_services:
        raise HTTPException(404, "Consultation request not found")
    return intake, visible_services


async def admin_service(
    session: AsyncSession,
    intake_id: uuid.UUID,
    service_request_id: uuid.UUID,
    admin: AdminUser,
) -> tuple[Intake, IntakeService]:
    intake, visible_services = await admin_intake(session, intake_id, admin)
    service_request = next((item for item in visible_services if item.id == service_request_id), None)
    if service_request is None:
        raise HTTPException(404, "Service request not found")
    return intake, service_request


async def client_intake(
    session: AsyncSession,
    intake_id: uuid.UUID,
    client: Client,
) -> Intake:
    intake = (
        await session.execute(
            select(Intake)
            .options(selectinload(Intake.services))
            .where(Intake.id == intake_id, Intake.client_id == client.id)
        )
    ).scalar_one_or_none()
    if intake is None:
        raise HTTPException(404, "Consultation request not found")
    return intake


async def client_service(
    session: AsyncSession,
    intake_id: uuid.UUID,
    service_request_id: uuid.UUID,
    client: Client,
) -> tuple[Intake, IntakeService]:
    intake = await client_intake(session, intake_id, client)
    service_request = next((item for item in intake.services if item.id == service_request_id), None)
    if service_request is None:
        raise HTTPException(404, "Service request not found")
    return intake, service_request


def consultation_payload(intake: Intake, visible_services: list[IntakeService]) -> dict:
    visible_fields = set().union(*(SERVICE_DETAILS.get(item.service, set()) for item in visible_services))
    return {
        "id": intake.id,
        "status": intake.status,
        "services": [
            {
                "id": item.id,
                "service": item.service,
                "approval_status": item.approval_status,
                "workflow_status": item.workflow_status,
            }
            for item in visible_services
        ],
        "details": {key: value for key, value in intake.details.items() if key in visible_fields},
        "urgency": intake.urgency,
        "source": intake.source,
        "plan": intake.plan,
        "message": intake.message,
        "created_at": intake.created_at,
        "client": intake.client,
    }


def message_payload(message: CaseMessage) -> dict:
    sender_name = (
        message.sender_admin.display_name
        if message.sender_admin is not None
        else message.sender_client.name
        if message.sender_client is not None
        else "Former account"
    )
    return {
        "id": message.id,
        "sender_role": message.sender_role,
        "sender_name": sender_name,
        "body": message.body,
        "created_at": message.created_at,
    }


def activity_payload(activity: CaseActivity) -> dict:
    return {
        "id": activity.id,
        "actor_role": activity.actor_role,
        "actor_name": activity.actor_admin.display_name if activity.actor_admin else ("Client" if activity.actor_role == "client" else "Former admin"),
        "event_type": activity.event_type,
        "summary": activity.summary,
        "changes": activity.changes,
        "created_at": activity.created_at,
    }


def document_payload(document) -> dict:
    return {
        "id": document.id,
        "original_name": document.original_name,
        "content_type": document.content_type,
        "size_bytes": document.size_bytes,
        "created_at": document.created_at,
    }
