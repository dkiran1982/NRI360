import uuid
from datetime import datetime, timedelta, timezone

from sqlalchemy import select

from .conftest import INTERNAL


async def submit_request(client, email="client@example.com"):
    return await client.post(
        "/v1/intake",
        headers=INTERNAL,
        json={
            "name": "Client Person",
            "email": email,
            "phone": "+1 214 555 0100",
            "city": "Dallas, TX",
            "status": "H-1B",
            "services": ["career-orchestration", "property-rental"],
            "propCity": "Hyderabad",
            "message": "Please coordinate both services.",
            "consentContact": True,
            "consentLegal": True,
        },
    )


async def add_admin(session_factory, username, role, *, verticals=None, service=None):
    from app.admin_auth import hash_password
    from app.models import AdminUser

    async with session_factory() as session:
        admin = AdminUser(
            username=username,
            display_name=username.title(),
            password_hash=hash_password("test-password-123"),
            role=role,
            verticals=verticals or [],
            service=service,
        )
        session.add(admin)
        await session.commit()
        await session.refresh(admin)
        return admin


async def admin_headers(client, username):
    response = await client.post(
        "/v1/admin/blog/auth/login",
        headers=INTERNAL,
        json={"username": username, "password": "test-password-123"},
    )
    assert response.status_code == 200, response.text
    return {
        **INTERNAL,
        "Cookie": response.headers["set-cookie"].split(";", 1)[0],
    }


async def client_headers(session_factory, client_id):
    from app.admin_auth import hash_session_token, new_session_token
    from app.models import ClientSession

    token = new_session_token()
    async with session_factory() as session:
        session.add(
            ClientSession(
                client_id=client_id,
                token_hash=hash_session_token(token),
                expires_at=datetime.now(timezone.utc) + timedelta(days=1),
            )
        )
        await session.commit()
    return {**INTERNAL, "Cookie": f"nri360_client_session={token}"}


async def test_service_scopes_approval_audit_and_shared_conversation(client, monkeypatch):
    from app import notify
    from app.db import SessionLocal
    from app.models import Intake, IntakeService

    mails = []
    monkeypatch.setattr(notify, "_send", lambda to, subject, body, settings, reply_to="": mails.append((to, subject, body)) or True)

    created = await submit_request(client)
    assert created.status_code == 200, created.text
    async with SessionLocal() as session:
        intake = await session.get(Intake, uuid.UUID(created.json()["id"]))
        assert intake is not None
        client_id = intake.client_id
        services = (
            await session.execute(
                select(IntakeService).where(IntakeService.intake_id == intake.id)
            )
        ).scalars().all()
        service_ids = {item.service: item.id for item in services}

    await add_admin(SessionLocal, "owner", "owner")
    await add_admin(SessionLocal, "career-lead", "super_user", verticals=["career"])
    await add_admin(SessionLocal, "career-admin", "admin", service="career-orchestration")
    await add_admin(SessionLocal, "property-admin", "admin", service="property-rental")
    await add_admin(SessionLocal, "education-admin", "admin", service="admissions")

    owner = await admin_headers(client, "owner")
    career_lead = await admin_headers(client, "career-lead")
    career_admin = await admin_headers(client, "career-admin")
    property_admin = await admin_headers(client, "property-admin")
    education_admin = await admin_headers(client, "education-admin")

    career_rows = await client.get("/v1/admin/consultations", headers=career_admin)
    assert career_rows.status_code == 200
    assert [item["service"] for item in career_rows.json()[0]["services"]] == ["career-orchestration"]
    property_rows = await client.get("/v1/admin/consultations", headers=property_admin)
    assert [item["service"] for item in property_rows.json()[0]["services"]] == ["property-rental"]
    assert (await client.get("/v1/admin/consultations", headers=education_admin)).json() == []
    assert [item["service"] for item in (await client.get("/v1/admin/consultations", headers=career_lead)).json()[0]["services"]] == ["career-orchestration"]
    assert len((await client.get("/v1/admin/consultations", headers=owner)).json()[0]["services"]) == 2

    career_service_id = str(service_ids["career-orchestration"])
    property_service_id = str(service_ids["property-rental"])
    intake_id = created.json()["id"]
    wrong_scope = await client.patch(
        f"/v1/admin/consultations/{intake_id}/services/{career_service_id}/approval",
        headers=property_admin,
        json={"approval_status": "approved"},
    )
    assert wrong_scope.status_code == 404

    client_auth = await client_headers(SessionLocal, client_id)
    blocked = await client.post(
        f"/v1/client/submissions/{intake_id}/services/{career_service_id}/messages",
        headers=client_auth,
        json={"body": "Is this service open?"},
    )
    assert blocked.status_code == 409

    approved = await client.patch(
        f"/v1/admin/consultations/{intake_id}/services/{career_service_id}/approval",
        headers=career_admin,
        json={"approval_status": "approved"},
    )
    assert approved.status_code == 200
    assert approved.json()["services"][0]["approval_status"] == "approved"
    decision_mails = [m for m in mails if "approved" in m[1]]
    assert len(decision_mails) == 1 and "Career orchestration" in decision_mails[0][1]
    assert "reason" not in decision_mails[0][2].lower()
    # Saving the same decision again must not email the client twice.
    again = await client.patch(
        f"/v1/admin/consultations/{intake_id}/services/{career_service_id}/approval",
        headers=career_admin,
        json={"approval_status": "approved", "reason": "internal note about the case"},
    )
    assert again.status_code == 200
    assert len([m for m in mails if "approved" in m[1]]) == 1
    assert not any("internal note" in m[2] for m in mails)

    client_message = await client.post(
        f"/v1/client/submissions/{intake_id}/services/{career_service_id}/messages",
        headers=client_auth,
        json={"body": "Can you help me plan my next steps?"},
    )
    assert client_message.status_code == 201
    admin_messages = await client.get(
        f"/v1/admin/consultations/{intake_id}/services/{career_service_id}/messages",
        headers=career_admin,
    )
    assert admin_messages.status_code == 200
    assert admin_messages.json()[0]["body"] == "Can you help me plan my next steps?"

    reply = await client.post(
        f"/v1/admin/consultations/{intake_id}/services/{career_service_id}/messages",
        headers=career_lead,
        json={"body": "Yes, we can coordinate a planning discussion."},
    )
    assert reply.status_code == 201
    reply_mails = [m for m in mails if m[1].startswith("New message about")]
    assert len(reply_mails) == 1 and "Career orchestration" in reply_mails[0][1]
    assert "planning discussion" not in reply_mails[0][2]  # the message text stays in the portal
    second = await client.post(
        f"/v1/admin/consultations/{intake_id}/services/{career_service_id}/messages",
        headers=career_lead,
        json={"body": "One more detail to add."},
    )
    assert second.status_code == 201
    assert len([m for m in mails if m[1].startswith("New message about")]) == 1  # a run of messages is one email
    client_messages = await client.get(
        f"/v1/client/submissions/{intake_id}/services/{career_service_id}/messages",
        headers=client_auth,
    )
    assert [item["sender_role"] for item in client_messages.json()] == ["client", "super_user", "super_user"]
    assert client_messages.json()[1]["body"] == "Yes, we can coordinate a planning discussion."

    profile_update = await client.patch(
        f"/v1/admin/consultations/{intake_id}",
        headers=career_admin,
        json={
            "profile": {"city": "Austin, TX"},
            "request": {"message": "Updated after a client call."},
        },
    )
    assert profile_update.status_code == 200, profile_update.text
    assert profile_update.json()["client"]["city"] == "Austin, TX"
    assert profile_update.json()["message"] == "Updated after a client call."
    out_of_scope_detail = await client.patch(
        f"/v1/admin/consultations/{intake_id}",
        headers=career_admin,
        json={"request": {"details": {"propCity": "Bengaluru"}}},
    )
    assert out_of_scope_detail.status_code == 403

    activity = await client.get(
        f"/v1/client/submissions/{intake_id}/activity",
        headers=client_auth,
    )
    assert activity.status_code == 200
    assert {item["event_type"] for item in activity.json()} >= {"service_approved", "profile_updated", "request_updated"}

    rejected = await client.patch(
        f"/v1/admin/consultations/{intake_id}/services/{property_service_id}/approval",
        headers=property_admin,
        json={"approval_status": "rejected", "reason": "Outside current service coverage."},
    )
    assert rejected.status_code == 200
    property_message = await client.post(
        f"/v1/client/submissions/{intake_id}/services/{property_service_id}/messages",
        headers=client_auth,
        json={"body": "Can we discuss this service?"},
    )
    assert property_message.status_code == 409

    another_intake = await submit_request(client, "another@example.com")
    hidden = await client.get(
        f"/v1/client/submissions/{another_intake.json()['id']}/activity",
        headers=client_auth,
    )
    assert hidden.status_code == 404


async def test_vertical_managers_can_only_assign_admins_inside_their_vertical(client):
    from app.db import SessionLocal

    await add_admin(SessionLocal, "career-lead", "super_user", verticals=["career"])
    headers = await admin_headers(client, "career-lead")
    allowed = await client.post(
        "/v1/admin/blog/accounts",
        headers=headers,
        json={
            "username": "career-editor",
            "display_name": "Career Editor",
            "password": "valid-password-123",
            "service": "career-orchestration",
        },
    )
    assert allowed.status_code == 201, allowed.text
    forbidden = await client.post(
        "/v1/admin/blog/accounts",
        headers=headers,
        json={
            "username": "education-editor",
            "display_name": "Education Editor",
            "password": "valid-password-123",
            "service": "admissions",
        },
    )
    assert forbidden.status_code == 403
    invalid_role = await client.post(
        "/v1/admin/blog/accounts",
        headers=headers,
        json={
            "username": "other-lead",
            "display_name": "Other Lead",
            "password": "valid-password-123",
            "role": "super_user",
            "verticals": ["education"],
        },
    )
    assert invalid_role.status_code == 403
