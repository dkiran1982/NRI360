from .catalog import SERVICES_BY_VERTICAL
from .models import AdminUser
from .schemas import SERVICES

# Which services each vertical's super users oversee. Derived from catalog.json: edit the catalog, not this file.
VERTICAL_SERVICES: dict[str, set[str]] = {key: set(services) for key, services in SERVICES_BY_VERTICAL.items()}

ALL_VERTICALS = frozenset(VERTICAL_SERVICES)
ALL_SERVICES = frozenset(SERVICES)


def managed_services(admin: AdminUser) -> set[str]:
    if admin.role == "owner":
        return set(ALL_SERVICES)
    if admin.role == "super_user":
        return set().union(*(VERTICAL_SERVICES.get(vertical, set()) for vertical in (admin.verticals or [])))
    if admin.role == "admin" and admin.service in ALL_SERVICES:
        return {admin.service}
    return set()


def can_manage_service(admin: AdminUser, service: str) -> bool:
    return service in managed_services(admin)
