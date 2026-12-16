from datetime import datetime, timedelta, timezone

import pytest
from sqlalchemy import select

from app.config import Settings
from app.db import SessionLocal
from app.maintenance import purge_expired
from app.models import AdminSession, AdminUser, Client, ClientLoginCode, ClientSession


GOOD = dict(
    environment="production",
    internal_token="x" * 32,
    ip_hash_salt="y" * 32,
    client_auth_secret="z" * 40,
    database_url="postgresql+asyncpg://nri360:S0meL0ngRandom@db:5432/nri360",
)


def test_production_accepts_strong_settings():
    assert Settings(**GOOD).production_problems() == []


@pytest.mark.parametrize(
    "override",
    [
        {"internal_token": ""},
        {"internal_token": "short"},
        {"ip_hash_salt": "change-me"},
        {"ip_hash_salt": ""},
        {"client_auth_secret": "tooshort"},
        {"database_url": "postgresql+asyncpg://nri360:nri360@db:5432/nri360"},
    ],
)
def test_production_rejects_weak_settings(override):
    assert Settings(**{**GOOD, **override}).production_problems()


async def test_purge_removes_only_expired_rows():
    now = datetime.now(timezone.utc)
    async with SessionLocal() as s:
        client = Client(name="A", email="a@example.com", phone="1234567")
        admin = AdminUser(username="boss", display_name="Boss", password_hash="x", role="owner")
        s.add_all([client, admin])
        await s.flush()
        s.add_all([
            ClientLoginCode(client_id=client.id, code_hash="h", expires_at=now - timedelta(minutes=1)),
            ClientLoginCode(client_id=client.id, code_hash="h2", expires_at=now + timedelta(minutes=5)),
            ClientSession(client_id=client.id, token_hash="old", expires_at=now - timedelta(days=1)),
            ClientSession(client_id=client.id, token_hash="new", expires_at=now + timedelta(days=1)),
            AdminSession(admin_id=admin.id, token_hash="aold", expires_at=now - timedelta(hours=1)),
            AdminSession(admin_id=admin.id, token_hash="anew", expires_at=now + timedelta(hours=1)),
        ])
        await s.commit()

    removed = await purge_expired()
    assert removed == {"client_login_codes": 1, "client_sessions": 1, "admin_sessions": 1}

    async with SessionLocal() as s:
        assert [r.code_hash for r in (await s.execute(select(ClientLoginCode))).scalars()] == ["h2"]
        assert [r.token_hash for r in (await s.execute(select(ClientSession))).scalars()] == ["new"]
        assert [r.token_hash for r in (await s.execute(select(AdminSession))).scalars()] == ["anew"]
