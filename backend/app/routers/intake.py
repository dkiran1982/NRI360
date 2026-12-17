import logging
from datetime import datetime, timedelta, timezone

import httpx
from fastapi import APIRouter, BackgroundTasks, Depends, Request
from fastapi.responses import JSONResponse
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from ..config import get_settings
from ..db import get_session
from ..notify import notify_client_confirmation, notify_new_request
from ..models import Client, Intake, IntakeService
from ..schemas import IntakeCreated, IntakeIn, looks_sensitive
from ..security import client_ip, hash_ip, limiter, require_internal_token

log = logging.getLogger("nri360.intake")
router = APIRouter(prefix="/v1", tags=["intake"])


async def notify(intake_id: str, services: list[str], visa_status: str) -> None:
    url = get_settings().intake_webhook_url
    if not url:
        return
    # Keep notifications minimal: no names, emails or messages leave the database through this hook.
    payload = {"event": "intake.created", "id": intake_id, "services": services, "status": visa_status}
    try:
        async with httpx.AsyncClient(timeout=10) as http:
            await http.post(url, json=payload)
    except httpx.HTTPError:
        log.exception("Intake notification failed")


@router.post("/intake", response_model=IntakeCreated, dependencies=[Depends(require_internal_token)])
async def create_intake(
    body: IntakeIn,
    request: Request,
    background: BackgroundTasks,
    session: AsyncSession = Depends(get_session),
):
    ip = client_ip(request)
    if not limiter.allow(ip):
        return JSONResponse({"ok": False, "error": "Too many submissions. Please try again later."}, status_code=429)

    if body.website:  # honeypot tripped: pretend success, store nothing
        return IntakeCreated()

    if looks_sensitive(body.free_text()):
        return JSONResponse(
            {"ok": False, "errors": {"message": "Please remove ID, card or account numbers. We will request documents securely if needed."}},
            status_code=422,
        )

    email = body.email.lower()
    client = (await session.execute(select(Client).where(Client.email == email))).scalar_one_or_none()
    details = body.details()
    existing = client is not None
    if client is None:
        client = Client(
            email=email, name=body.name, phone=body.phone, contact_pref=body.contactPref,
            city=body.city, visa_status=body.status,
        )
        session.add(client)
    else:
        # The form is unauthenticated, so anyone can type someone else's email. Never overwrite an existing
        # profile from it: only fill gaps, and show staff what was submitted so they can reconcile it.
        if not client.city:
            client.city = body.city
        if client.visa_status in ("", "Other"):
            client.visa_status = body.status
        if body.name != client.name:
            details["submittedName"] = body.name
        if body.phone != client.phone:
            details["submittedPhone"] = body.phone
        if body.contactPref != client.contact_pref:
            details["submittedContactPref"] = body.contactPref

    # Confirmation email goes to whatever address was typed, so cap it: at most one per client per hour.
    recent_before = 0
    if existing:
        since = datetime.now(timezone.utc) - timedelta(hours=1)
        recent_before = (await session.execute(
            select(func.count()).select_from(Intake).where(Intake.client_id == client.id, Intake.created_at > since)
        )).scalar_one()

    intake = Intake(
        client=client,
        details=details,
        urgency=body.urgency,
        source=body.source,
        plan=body.plan,
        message=body.message,
        consent_contact=body.consentContact,
        consent_legal=body.consentLegal,
        ip_hash=hash_ip(ip),
        services=[IntakeService(service=s) for s in body.services],
    )
    session.add(intake)
    await session.commit()

    background.add_task(notify, str(intake.id), body.services, body.status)
    background.add_task(
        notify_new_request, name=body.name, email=email, phone=body.phone, contact_pref=body.contactPref,
        visa_status=body.status, urgency=body.urgency, plan=body.plan or "", source=body.source or "",
        services=list(body.services), existing_client=existing,
    )
    if recent_before == 0:
        background.add_task(notify_client_confirmation, name=body.name, email=email, services=list(body.services))
    return IntakeCreated(id=intake.id)
