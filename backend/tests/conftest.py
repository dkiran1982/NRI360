import os

# Configure before the app is imported. Set TEST_DATABASE_URL to run against Postgres instead of SQLite.
os.environ["DATABASE_URL"] = os.environ.get("TEST_DATABASE_URL", "sqlite+aiosqlite:///./test.db")
os.environ["INTERNAL_TOKEN"] = "test-internal"
os.environ["ADMIN_API_KEY"] = "test-admin"
os.environ["CLIENT_AUTH_SECRET"] = "test-client-auth-secret-with-32-bytes"
os.environ["SMTP_HOST"] = "mail.test"
os.environ["SMTP_FROM_EMAIL"] = "portal@nri360.test"
os.environ["ENVIRONMENT"] = "test"
os.environ["UPLOAD_DIR"] = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".test-uploads")

import pytest  # noqa: E402
from httpx import ASGITransport, AsyncClient  # noqa: E402

from app.db import Base, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.notify import _send as REAL_SEND  # noqa: E402
from app.security import limiter  # noqa: E402


@pytest.fixture(autouse=True)
def no_real_mail(monkeypatch):
    """Tests never open an SMTP connection; notification tests install their own recorder."""
    from app import notify

    monkeypatch.setattr(notify, "_send", lambda *a, **k: True)


@pytest.fixture(autouse=True)
async def fresh_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    limiter.reset()
    yield


@pytest.fixture
async def client():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        yield c


@pytest.fixture
def valid():
    return {
        "name": "Test User",
        "email": "Test@Example.com",
        "phone": "+1 214 555 0100",
        "status": "H-1B",
        "services": ["career-orchestration", "property-rental"],
        "propCity": "Hyderabad",
        "propType": "Flat / apartment",
        "message": "Want to rent out our flat.",
        "consentContact": True,
        "consentLegal": True,
    }


INTERNAL = {"X-Internal-Token": "test-internal"}
ADMIN = {"X-API-Key": "test-admin"}
