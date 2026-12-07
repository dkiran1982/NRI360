import asyncio
from getpass import getpass

from sqlalchemy import func, select

from .admin_auth import hash_password
from .db import SessionLocal
from .models import AdminUser
from .routers.blog import AdminAccountCreate


async def create_first_owner() -> None:
    async with SessionLocal() as session:
        existing = await session.scalar(select(func.count()).select_from(AdminUser))
        if existing:
            raise SystemExit("Admin accounts already exist. Create additional accounts from the admin dashboard.")

        display_name = input("Owner display name: ")
        username = input("Owner username: ")
        password = getpass("Password (at least 12 characters): ")
        confirmation = getpass("Confirm password: ")
        if password != confirmation:
            raise SystemExit("Passwords do not match.")

        account = AdminAccountCreate(
            username=username,
            display_name=display_name,
            password=password,
            role="owner",
        )
        session.add(
            AdminUser(
                username=account.username,
                display_name=account.display_name,
                password_hash=hash_password(account.password),
                role=account.role,
                verticals=[],
            )
        )
        await session.commit()
        print(f"Created owner account '{account.username}'.")


if __name__ == "__main__":
    asyncio.run(create_first_owner())
