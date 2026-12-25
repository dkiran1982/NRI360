"""The API's view of NRI360's verticals and services. Loaded from catalog.json, which is an exact copy of the
site's catalog/catalog.json (edit that file, then run `npm run sync:catalog`; a test fails if the copies differ)."""
import json
from pathlib import Path

_data = json.loads((Path(__file__).with_name("catalog.json")).read_text(encoding="utf-8"))

VERTICAL_KEYS: tuple[str, ...] = tuple(v["key"] for v in _data["verticals"])
SERVICE_SLUGS: tuple[str, ...] = tuple(s["slug"] for s in _data["services"])
SERVICE_NAMES: dict[str, str] = {s["slug"]: s["name"] for s in _data["services"]}
BLOG_CATEGORIES: dict[str, str] = {c["slug"]: c["name"] for c in _data["blogCategories"]}
VERTICAL_OF_SERVICE: dict[str, str] = {s["slug"]: s["vertical"] for s in _data["services"]}
SERVICES_BY_VERTICAL: dict[str, set[str]] = {
    key: {s["slug"] for s in _data["services"] if s["vertical"] == key} for key in VERTICAL_KEYS
}
