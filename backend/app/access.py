from .models import AdminUser
from .schemas import SERVICES

VERTICAL_SERVICES: dict[str, set[str]] = {
    "career": {
        "career-orchestration",
        "training-and-job-search",
        "pr-and-digital-marketing",
    },
    "education": {"admissions", "research-academic-projects", "ivy-league-pathway"},
    "wealth": {
        "wealth-management",
        "financial-advocacy",
        "financial-management",
        "property-rental",
        "property-buy",
        "property-sell",
        "property-maintenance",
    },
    "immigration": {
        "immigration-coordination",
        "visitor-visa",
        "eb1a-profile-orchestration",
        "niw-profile-building",
    },
}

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
