from datetime import datetime, timedelta, timezone

from sqlalchemy import select

from .conftest import INTERNAL
from .test_case_workflows import client_headers
from .test_client_portal import submit_profile

EMAIL = "pw.client@example.com"
GOOD = "correct horse battery 42"


async def make_client(client):
    from app.db import SessionLocal
    from app.models import Client

    assert (await submit_profile(client, EMAIL, "Pat Client")).status_code == 200
    async with SessionLocal() as s:
        return (await s.execute(select(Client).where(Client.email == EMAIL))).scalar_one().id


async def login(client, password, email=EMAIL):
    return await client.post("/v1/client/auth/login-password", headers=INTERNAL, json={"email": email, "password": password})


async def test_password_flow_and_me_reports_has_password(client, monkeypatch):
    from app import notify
    from app.db import SessionLocal

    sent = []
    monkeypatch.setattr(notify, "_send", lambda to, subject, body, settings, reply_to="": sent.append((to, subject)) or True)
    cid = await make_client(client)
    headers = await client_headers(SessionLocal, cid)

    assert (await client.get("/v1/client/auth/me", headers=headers)).json()["has_password"] is False
    assert (await login(client, GOOD)).status_code == 401  # nothing set yet

    short = await client.post("/v1/client/auth/set-password", headers=headers, json={"password": "short"})
    assert short.status_code == 422
    same_as_email = await client.post("/v1/client/auth/set-password", headers=headers, json={"password": EMAIL})
    assert same_as_email.status_code == 422
    ok = await client.post("/v1/client/auth/set-password", headers=headers, json={"password": GOOD})
    assert ok.status_code == 200 and ok.json()["has_password"] is True
    assert "password_hash" not in ok.text and GOOD not in ok.text
    assert (EMAIL, "Your NRI360 portal password was changed") in sent

    signed_in = await login(client, GOOD)
    assert signed_in.status_code == 200
    assert "nri360_client_session" in signed_in.headers.get("set-cookie", "")
    assert (await login(client, GOOD, email=EMAIL.upper())).status_code == 200  # email is case-insensitive


async def test_failures_look_identical_and_lock_after_five(client):
    from app.db import SessionLocal
    from app.models import Client

    cid = await make_client(client)
    headers = await client_headers(SessionLocal, cid)
    await client.post("/v1/client/auth/set-password", headers=headers, json={"password": GOOD})

    unknown = await login(client, "whatever-password", email="nobody@example.com")
    wrong = await login(client, "wrong password!!")
    assert unknown.status_code == wrong.status_code == 401
    assert unknown.json() == wrong.json()  # cannot tell an unknown email from a wrong password

    from app.security import limiter

    limiter.reset()  # the request rate limit is separate from, and checked before, the account lockout
    for _ in range(4):
        await login(client, "wrong password!!")
    limiter.reset()
    locked_out = await login(client, GOOD)  # 5th wrong try happened above, so now locked even for the right password
    assert locked_out.status_code == 401 and locked_out.json() == wrong.json()

    async with SessionLocal() as s:
        row = await s.get(Client, cid)
        assert row.password_locked_until is not None
        row.password_locked_until = datetime.now(timezone.utc) - timedelta(minutes=1)  # lock expires
        await s.commit()
    limiter.reset()
    assert (await login(client, GOOD)).status_code == 200


async def test_setting_a_password_signs_out_other_devices_and_requires_sign_in(client):
    from app.db import SessionLocal

    cid = await make_client(client)
    here = await client_headers(SessionLocal, cid)
    other = await client_headers(SessionLocal, cid)
    assert (await client.post("/v1/client/auth/set-password", headers=INTERNAL, json={"password": GOOD})).status_code == 401
    assert (await client.post("/v1/client/auth/set-password", headers=here, json={"password": GOOD})).status_code == 200
    assert (await client.get("/v1/client/auth/me", headers=here)).status_code == 200
    assert (await client.get("/v1/client/auth/me", headers=other)).status_code == 401
