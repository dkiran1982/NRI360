import asyncio
import logging
from contextlib import asynccontextmanager, suppress

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy import text

from .config import get_settings
from .db import engine
from .maintenance import run_periodically
from .routers import admin, blog, client_auth, consultations, intake

logging.basicConfig(level=logging.INFO)
settings = get_settings()

if settings.is_production:
    _problems = settings.production_problems()
    if _problems:
        # Fail closed: refuse to start rather than run production with open or default secrets.
        raise RuntimeError("Insecure production configuration: " + "; ".join(_problems))


@asynccontextmanager
async def lifespan(_: FastAPI):
    task = asyncio.create_task(run_periodically())
    try:
        yield
    finally:
        task.cancel()
        with suppress(asyncio.CancelledError):
            await task


app = FastAPI(
    lifespan=lifespan,
    title="NRI360 API",
    version="0.1.0",
    docs_url=None if settings.is_production else "/docs",
    redoc_url=None,
    openapi_url=None if settings.is_production else "/openapi.json",
)

# Friendly field errors in the same shape the website form expects: {"ok": false, "errors": {field: message}}
_MESSAGES = {
    "name": "Enter your full name",
    "email": "Enter a valid email",
    "phone": "Enter a phone or WhatsApp number",
    "services": "Pick at least one service",
    "consentContact": "Please agree to be contacted",
    "consentLegal": "Please confirm you understand NRI360 is not a law firm",
}


@app.exception_handler(RequestValidationError)
async def validation_handler(_: Request, exc: RequestValidationError):
    errors: dict[str, str] = {}
    for e in exc.errors():
        loc = [str(p) for p in e.get("loc", []) if p not in ("body",)]
        field = loc[0] if loc else "form"
        errors.setdefault(field, _MESSAGES.get(field, "Please check this field"))
    return JSONResponse({"ok": False, "errors": errors}, status_code=422)


@app.get("/health", tags=["health"])
async def health():
    async with engine.connect() as conn:
        await conn.execute(text("SELECT 1"))
    return {"ok": True}


app.include_router(intake.router)
app.include_router(admin.router)
app.include_router(client_auth.router)
app.include_router(consultations.router)
app.include_router(blog.public_router)
app.include_router(blog.auth_router)
app.include_router(blog.admin_router)
