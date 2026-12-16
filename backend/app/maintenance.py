"""Housekeeping: delete expired sign-in codes and sessions so they do not pile up forever."""

import asyncio
import logging
from datetime import datetime, timezone

from sqlalchemy import delete

from .db import SessionLocal
from .models import AdminSession, ClientLoginCode, ClientSession

log = logging.getLogger("nri360.maintenance")
PURGE_INTERVAL_SECONDS = 60 * 60


async def purge_expired() -> dict[str, int]:
    """Remove rows whose expiry has passed. Safe to run any time and from several workers at once."""
    now = datetime.now(timezone.utc)
    removed: dict[str, int] = {}
    async with SessionLocal() as session:
        for model in (ClientLoginCode, ClientSession, AdminSession):
            result = await session.execute(delete(model).where(model.expires_at < now))
            removed[model.__tablename__] = result.rowcount or 0
        await session.commit()
    return removed


async def run_periodically(interval: int = PURGE_INTERVAL_SECONDS) -> None:
    while True:
        try:
            removed = await purge_expired()
            if any(removed.values()):
                log.info("Purged expired rows: %s", removed)
        except asyncio.CancelledError:
            raise
        except Exception:
            log.exception("Expired-row purge failed")
        await asyncio.sleep(interval)
