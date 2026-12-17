"""Reset an existing admin's password. Run inside the API container (see deploy/RESET-ADMIN.md for the one-liner).

You type the new password at a hidden prompt: it is never echoed, logged or passed on the command line.
It also signs that admin out everywhere, so any old session stops working.
"""
import asyncio
from getpass import getpass

from sqlalchemy import delete, select

from app.admin_auth import hash_password
from app.db import SessionLocal
from app.models import AdminSession, AdminUser

MIN_LEN = 12


async def reset(username: str, password: str, confirmation: str) -> str:
    if password != confirmation:
        return "Passwords do not match. Nothing was changed."
    if len(password) < MIN_LEN:
        return f"Use at least {MIN_LEN} characters. Nothing was changed."
    async with SessionLocal() as session:
        admin = await session.scalar(select(AdminUser).where(AdminUser.username == username.strip()))
        if admin is None:
            return "No admin with that username. Nothing was changed."
        if not admin.is_active:
            return "That account is disabled. Re-enable it from the admin dashboard first. Nothing was changed."
        admin.password_hash = hash_password(password)
        await session.execute(delete(AdminSession).where(AdminSession.admin_id == admin.id))
        await session.commit()
        return f"Password updated for '{admin.username}' and all their sessions were signed out."


def main() -> None:
    username = input("Admin username: ")
    password = getpass("New password (at least 12 characters, hidden): ")
    confirmation = getpass("Type it again: ")
    print(asyncio.run(reset(username, password, confirmation)))


if __name__ == "__main__":
    main()
