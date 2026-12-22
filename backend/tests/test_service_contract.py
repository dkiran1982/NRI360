from pathlib import Path
from typing import get_args

from app.access import ALL_VERTICALS, VERTICAL_SERVICES
from app.catalog import SERVICE_NAMES, SERVICE_SLUGS, VERTICAL_KEYS
from app.notify import SERVICE_LABELS
from app.routers.blog import Service as AdminService
from app.routers.blog import Vertical
from app.schemas import SERVICES


def test_every_part_of_the_api_derives_from_the_one_catalog():
    assigned = [service for services in VERTICAL_SERVICES.values() for service in services]
    assert SERVICES == set(SERVICE_SLUGS)
    assert set(get_args(AdminService)) == SERVICES
    assert set(assigned) == SERVICES and len(assigned) == len(set(assigned))  # each service in exactly one vertical
    assert set(get_args(Vertical)) == set(VERTICAL_KEYS) == set(ALL_VERTICALS)
    assert set(SERVICE_LABELS) == SERVICES and SERVICE_LABELS is SERVICE_NAMES


def test_media_is_a_full_vertical_and_pr_is_managed_under_it():
    assert "media" in ALL_VERTICALS
    assert VERTICAL_SERVICES["media"] == {
        "community-media-services", "personality-building-services", "pr-and-digital-marketing", "branding-strategies",
    }
    assert "pr-and-digital-marketing" not in VERTICAL_SERVICES["career"]


def test_api_catalog_is_an_exact_copy_of_the_website_catalog():
    root = Path(__file__).resolve().parents[2] / "catalog" / "catalog.json"
    if not root.exists():  # the API image is built from backend/ alone
        return
    assert root.read_text(encoding="utf-8") == (Path(__file__).resolve().parents[1] / "app" / "catalog.json").read_text(encoding="utf-8")
