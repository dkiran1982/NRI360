from .conftest import ADMIN, INTERNAL


async def submit_profile(client, email, name):
    return await client.post(
        "/v1/intake",
        headers=INTERNAL,
        json={
            "name": name,
            "email": email,
            "phone": "+1 214 555 0100",
            "status": "H-1B",
            "services": ["career-orchestration"],
            "message": "Consultation request",
            "consentContact": True,
            "consentLegal": True,
        },
    )


async def test_client_can_only_view_own_submissions(client, monkeypatch):
    from app.routers import client_auth

    sent_codes = []
    monkeypatch.setattr(
        client_auth,
        "send_client_login_code",
        lambda email, code, settings: sent_codes.append((email, code)),
    )
    await submit_profile(client, "first@example.com", "First Client")
    await submit_profile(client, "second@example.com", "Second Client")

    request_code = await client.post(
        "/v1/client/auth/request-code",
        headers=INTERNAL,
        json={"email": "FIRST@example.com"},
    )
    assert request_code.status_code == 202
    assert "If an account exists" in request_code.json()["message"]
    assert sent_codes[0][0] == "first@example.com"

    unauthorized = await client.get("/v1/client/submissions", headers=INTERNAL)
    assert unauthorized.status_code == 401

    verified = await client.post(
        "/v1/client/auth/verify-code",
        headers=INTERNAL,
        json={"email": "first@example.com", "code": sent_codes[0][1]},
    )
    assert verified.status_code == 200
    assert verified.json()["name"] == "First Client"
    assert verified.json()["email"] == "first@example.com"
    assert verified.json()["phone"] == "+1 214 555 0100"
    assert verified.json()["city"] == ""
    assert verified.json()["visa_status"] == "H-1B"
    assert "httponly" in verified.headers["set-cookie"].lower()
    session_headers = {
        **INTERNAL,
        "Cookie": verified.headers["set-cookie"].split(";", 1)[0],
    }

    submissions = await client.get("/v1/client/submissions", headers=session_headers)
    assert submissions.status_code == 200
    assert len(submissions.json()) == 1
    assert submissions.json()[0]["services"][0]["service"] == "career-orchestration"
    assert submissions.json()[0]["services"][0]["approval_status"] == "pending"
    assert submissions.json()[0]["message"] == "Consultation request"
    assert "client" not in submissions.json()[0]

    me = await client.get("/v1/client/auth/me", headers=session_headers)
    assert me.status_code == 200
    assert me.json()["email"] == "first@example.com"
    logout = await client.post("/v1/client/auth/logout", headers=session_headers)
    assert logout.status_code == 204
    assert (await client.get("/v1/client/submissions", headers=session_headers)).status_code == 401


async def test_client_code_responses_do_not_enumerate_accounts(client, monkeypatch):
    from app.routers import client_auth

    unauthenticated = await client.post(
        "/v1/client/auth/request-code",
        json={"email": "known@example.com"},
    )
    assert unauthenticated.status_code == 401

    sent_codes = []
    monkeypatch.setattr(
        client_auth,
        "send_client_login_code",
        lambda email, code, settings: sent_codes.append((email, code)),
    )
    await submit_profile(client, "known@example.com", "Known Client")

    known = await client.post(
        "/v1/client/auth/request-code",
        headers={**INTERNAL, "X-Client-IP": "198.51.100.11"},
        json={"email": "known@example.com"},
    )
    unknown = await client.post(
        "/v1/client/auth/request-code",
        headers={**INTERNAL, "X-Client-IP": "198.51.100.12"},
        json={"email": "unknown@example.com"},
    )
    assert known.status_code == unknown.status_code == 202
    assert known.json() == unknown.json()
    assert [email for email, _ in sent_codes] == ["known@example.com"]


async def test_invalid_client_codes_are_limited_and_codes_are_single_use(client, monkeypatch):
    from app.routers import client_auth

    sent_codes = []
    monkeypatch.setattr(
        client_auth,
        "send_client_login_code",
        lambda email, code, settings: sent_codes.append((email, code)),
    )
    await submit_profile(client, "client@example.com", "Client One")
    await client.post(
        "/v1/client/auth/request-code",
        headers=INTERNAL,
        json={"email": "client@example.com"},
    )

    invalid = await client.post(
        "/v1/client/auth/verify-code",
        headers=INTERNAL,
        json={"email": "client@example.com", "code": "000000" if sent_codes[0][1] != "000000" else "000001"},
    )
    assert invalid.status_code == 401

    valid = await client.post(
        "/v1/client/auth/verify-code",
        headers=INTERNAL,
        json={"email": "client@example.com", "code": sent_codes[0][1]},
    )
    assert valid.status_code == 200
    second_use = await client.post(
        "/v1/client/auth/verify-code",
        headers=INTERNAL,
        json={"email": "client@example.com", "code": sent_codes[0][1]},
    )
    assert second_use.status_code == 401


async def test_admin_consultation_view_requires_named_admin_session(client, valid):
    from app.admin_auth import hash_password
    from app.db import SessionLocal
    from app.models import AdminUser

    await client.post("/v1/intake", headers=INTERNAL, json=valid)
    assert (await client.get("/v1/admin/consultations", headers=ADMIN)).status_code == 401

    async with SessionLocal() as session:
        session.add(
            AdminUser(
                username="consult-admin",
                display_name="Consultation Admin",
                password_hash=hash_password("test-password-123"),
                role="owner",
                verticals=[],
            )
        )
        await session.commit()

    login = await client.post(
        "/v1/admin/blog/auth/login",
        headers=INTERNAL,
        json={"username": "consult-admin", "password": "test-password-123"},
    )
    assert login.status_code == 200
    admin_cookie = login.headers["set-cookie"].split(";", 1)[0]
    consultations = await client.get(
        "/v1/admin/consultations",
        headers={**INTERNAL, "Cookie": admin_cookie},
    )
    assert consultations.status_code == 200
    assert len(consultations.json()) == 1
    assert consultations.json()[0]["client"]["email"] == "test@example.com"
