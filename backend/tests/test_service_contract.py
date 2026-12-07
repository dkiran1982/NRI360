import re
from pathlib import Path
from typing import get_args

from app.access import VERTICAL_SERVICES
from app.routers.blog import Service as AdminService
from app.schemas import SERVICES


def test_service_ids_stay_aligned_across_web_and_api():
    repository_root = Path(__file__).resolve().parents[2]
    intake_source = (repository_root / "lib" / "intake.ts").read_text(encoding="utf-8")
    frontend_services = set(
        re.findall(r'\{\s*value:\s*"([^"]+)"\s*,\s*label\s*:', intake_source)
    )
    assigned_services = [
        service
        for vertical_services in VERTICAL_SERVICES.values()
        for service in vertical_services
    ]

    assert frontend_services == SERVICES
    assert set(get_args(AdminService)) == SERVICES
    assert set(assigned_services) == SERVICES
    assert len(assigned_services) == len(set(assigned_services))
