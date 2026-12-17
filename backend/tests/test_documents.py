import shutil
import uuid
from pathlib import Path

import pytest
from sqlalchemy import select

from .conftest import INTERNAL
from .test_case_workflows import add_admin, admin_headers, client_headers, submit_request

PDF = b"%PDF-1.4\n1 0 obj << /Secret (top secret passport 12345) >> endobj\n%%EOF"


@pytest.fixture(autouse=True)
def clean_upload_dir():
    from app.config import get_settings

    shutil.rmtree(get_settings().upload_dir, ignore_errors=True)
    yield
    shutil.rmtree(get_settings().upload_dir, ignore_errors=True)


async def setup_case(client, monkeypatch, approve=True):
    from app import notify
    from app.db import SessionLocal
    from app.models import Intake, IntakeService

    mails = []
    monkeypatch.setattr(notify.get_settings(), "admin_notify_email", "owner@example.com")
    monkeypatch.setattr(notify, "_send", lambda to, subject, body, settings, reply_to="": mails.append((to, subject, body)) or True)
    created = await submit_request(client)
    intake_id = created.json()["id"]
    async with SessionLocal() as s:
        intake = await s.get(Intake, uuid.UUID(intake_id))
        services = (await s.execute(select(IntakeService).where(IntakeService.intake_id == intake.id))).scalars().all()
        ids = {x.service: x.id for x in services}
        client_id = intake.client_id
    await add_admin(SessionLocal, "career-admin", "admin", service="career-orchestration")
    await add_admin(SessionLocal, "property-admin", "admin", service="property-rental")
    career = await admin_headers(client, "career-admin")
    prop = await admin_headers(client, "property-admin")
    sid = str(ids["career-orchestration"])
    if approve:
        r = await client.patch(f"/v1/admin/consultations/{intake_id}/services/{sid}/approval", headers=career, json={"approval_status": "approved"})
        assert r.status_code == 200
    headers = await client_headers(SessionLocal, client_id)
    base = f"/v1/client/submissions/{intake_id}/services/{sid}/documents"
    admin_base = f"/v1/admin/consultations/{intake_id}/services/{sid}/documents"
    return dict(headers=headers, base=base, admin_base=admin_base, career=career, prop=prop, mails=mails,
                intake_id=intake_id, sid=sid, client_id=client_id)


def up(case, name="passport.pdf", data=PDF, ctype="application/pdf"):
    return {**case["headers"], "Content-Type": ctype, "X-File-Name": name}


async def test_upload_is_blocked_until_the_service_is_approved(client, monkeypatch):
    c = await setup_case(client, monkeypatch, approve=False)
    r = await client.post(c["base"], headers=up(c), content=PDF)
    assert r.status_code == 409


async def test_upload_list_download_and_encryption_at_rest(client, monkeypatch):
    from app.config import get_settings

    c = await setup_case(client, monkeypatch)
    r = await client.post(c["base"], headers=up(c), content=PDF)
    assert r.status_code == 201, r.text
    doc = r.json()
    assert doc["original_name"] == "passport.pdf" and doc["size_bytes"] == len(PDF)
    assert "storage_name" not in doc and "sha256" not in doc

    on_disk = [p for p in Path(get_settings().upload_dir).rglob("*.bin")]
    assert len(on_disk) == 1
    assert b"top secret passport" not in on_disk[0].read_bytes()  # encrypted, not plaintext
    assert on_disk[0].stat().st_mode & 0o077 == 0  # owner-only permissions

    listed = await client.get(c["base"], headers=c["headers"])
    assert [d["id"] for d in listed.json()] == [doc["id"]]

    dl = await client.get(f"{c['base']}/{doc['id']}/download", headers=c["headers"])
    assert dl.status_code == 200 and dl.content == PDF
    assert dl.headers["content-disposition"].startswith("attachment;")
    assert dl.headers["x-content-type-options"] == "nosniff"
    assert dl.headers["cache-control"] == "no-store"


async def test_rejects_bad_files(client, monkeypatch):
    c = await setup_case(client, monkeypatch)
    for name, data, code in [
        ("virus.exe", b"MZ\x90\x00", 415),
        ("page.html", b"<script>alert(1)</script>", 415),
        ("fake.pdf", b"\x89PNG\r\n\x1a\nnot a pdf", 415),  # content does not match the extension
        ("empty.pdf", b"", 422),
        ("noext", PDF, 415),
        ("resume.docx", b"PK\x03\x04word", 415),  # a zip header alone is not a Word file
        ("macro.docm", b"PK\x03\x04", 415),  # macro-enabled Office files are not accepted
        ("binary.txt", b"abc\x00\x01\x02def", 415),  # a .txt must be text
        ("fake.heic", b"\xff\xd8\xff\xe0jpeg", 415),
    ]:
        r = await client.post(c["base"], headers=up(c, name=name), content=data)
        assert r.status_code == code, (name, r.status_code, r.text)
    big = b"%PDF-" + b"0" * (10 * 1024 * 1024)
    assert (await client.post(c["base"], headers=up(c), content=big)).status_code == 413
    assert (await client.get(c["base"], headers=c["headers"])).json() == []


async def test_file_names_are_sanitised(client, monkeypatch):
    c = await setup_case(client, monkeypatch)
    r = await client.post(c["base"], headers=up(c, name="..%2F..%2Fetc%2Fmy%20pass<port>.pdf"), content=PDF)
    assert r.status_code == 201
    assert r.json()["original_name"] == "my passport.pdf"


async def test_other_clients_and_out_of_scope_admins_cannot_reach_documents(client, monkeypatch):
    from app.db import SessionLocal
    from app.models import Client

    c = await setup_case(client, monkeypatch)
    doc = (await client.post(c["base"], headers=up(c), content=PDF)).json()

    await submit_request(client, email="someone.else@example.com")
    async with SessionLocal() as s:
        other = (await s.execute(select(Client).where(Client.email == "someone.else@example.com"))).scalar_one()
    other_headers = await client_headers(SessionLocal, other.id)
    assert (await client.get(f"{c['base']}/{doc['id']}/download", headers=other_headers)).status_code == 404
    assert (await client.get(c["base"], headers=other_headers)).status_code == 404
    assert (await client.get(f"{c['base']}/{doc['id']}/download", headers=INTERNAL)).status_code == 401  # not signed in

    assert (await client.get(c["admin_base"], headers=c["prop"])).status_code == 404  # property admin, career document
    assert (await client.get(f"{c['admin_base']}/{doc['id']}/download", headers=c["prop"])).status_code == 404


async def test_admin_can_download_and_it_is_audited_and_alerted(client, monkeypatch):
    c = await setup_case(client, monkeypatch)
    doc = (await client.post(c["base"], headers=up(c), content=PDF)).json()
    alerts = [m for m in c["mails"] if m[1].startswith("[NRI360] New document")]
    assert len(alerts) == 1 and "passport" not in alerts[0][2]  # file names stay in the admin area

    listed = await client.get(c["admin_base"], headers=c["career"])
    assert [d["original_name"] for d in listed.json()] == ["passport.pdf"]
    dl = await client.get(f"{c['admin_base']}/{doc['id']}/download", headers=c["career"])
    assert dl.status_code == 200 and dl.content == PDF

    activity = (await client.get(f"/v1/client/submissions/{c['intake_id']}/activity", headers=c["headers"])).json()
    kinds = [a["event_type"] for a in activity]
    assert "document_uploaded" in kinds and "document_downloaded" in kinds
    assert next(a for a in activity if a["event_type"] == "document_uploaded")["actor_name"] == "Client"


async def test_client_can_delete_and_the_file_is_removed(client, monkeypatch):
    from app.config import get_settings

    c = await setup_case(client, monkeypatch)
    doc = (await client.post(c["base"], headers=up(c), content=PDF)).json()
    gone = await client.delete(f"{c['base']}/{doc['id']}", headers=c["headers"])
    assert gone.status_code == 204
    assert (await client.get(c["base"], headers=c["headers"])).json() == []
    assert list(Path(get_settings().upload_dir).rglob("*.bin")) == []


async def test_batch_uploads_send_one_alert_and_cap_is_enforced(client, monkeypatch):
    from app import documents

    monkeypatch.setattr(documents, "MAX_FILES_PER_SERVICE", 3)
    c = await setup_case(client, monkeypatch)
    for i in range(3):
        assert (await client.post(c["base"], headers=up(c, name=f"doc{i}.pdf"), content=PDF)).status_code == 201
    assert len([m for m in c["mails"] if m[1].startswith("[NRI360] New document")]) == 1
    assert (await client.post(c["base"], headers=up(c, name="one-too-many.pdf"), content=PDF)).status_code == 409


async def test_tampered_or_missing_file_is_not_served(client, monkeypatch):
    from app.config import get_settings

    c = await setup_case(client, monkeypatch)
    doc = (await client.post(c["base"], headers=up(c), content=PDF)).json()
    path = next(Path(get_settings().upload_dir).rglob("*.bin"))
    path.write_bytes(path.read_bytes()[:-5] + b"XXXXX")  # corrupt the ciphertext
    assert (await client.get(f"{c['base']}/{doc['id']}/download", headers=c["headers"])).status_code == 404


async def test_photos_from_phones_are_accepted(client, monkeypatch):
    c = await setup_case(client, monkeypatch)
    samples = {
        "photo.jpg": b"\xff\xd8\xff\xe0\x00\x10JFIF",
        "scan.png": b"\x89PNG\r\n\x1a\n" + b"0" * 20,
        "web.webp": b"RIFF\x10\x00\x00\x00WEBPVP8 ",
        "IMG_0001.HEIC": b"\x00\x00\x00\x18ftypheic\x00\x00\x00\x00mif1heic",
    }
    for name, data in samples.items():
        r = await client.post(c["base"], headers=up(c, name=name), content=data)
        assert r.status_code == 201, (name, r.text)


def make_zip(*names):
    import io
    import zipfile

    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w") as z:
        for name in names:
            z.writestr(name, "<xml/>")
    return buffer.getvalue()


async def test_word_powerpoint_and_text_files_are_accepted(client, monkeypatch):
    c = await setup_case(client, monkeypatch)
    samples = {
        "cv.docx": make_zip("[Content_Types].xml", "word/document.xml"),
        "deck.pptx": make_zip("[Content_Types].xml", "ppt/presentation.xml"),
        "old.doc": b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1" + b"0" * 40,
        "old.ppt": b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1" + b"0" * 40,
        "notes.txt": "My notes, with unicode: \u0c24\u0c46\u0c32\u0c41\u0c17\u0c41".encode("utf-8"),
    }
    for name, data in samples.items():
        r = await client.post(c["base"], headers=up(c, name=name), content=data)
        assert r.status_code == 201, (name, r.text)
    got = await client.get(f"{c['base']}/{(await client.get(c['base'], headers=c['headers'])).json()[-1]['id']}/download", headers=c["headers"])
    assert got.headers["content-type"].startswith("text/plain") and got.headers["content-disposition"].startswith("attachment;")


async def test_office_files_must_really_be_office_files(client, monkeypatch):
    c = await setup_case(client, monkeypatch)
    wrong_kind = make_zip("[Content_Types].xml", "ppt/presentation.xml")  # a PowerPoint named .docx
    assert (await client.post(c["base"], headers=up(c, name="x.docx"), content=wrong_kind)).status_code == 415
    assert (await client.post(c["base"], headers=up(c, name="x.pptx"), content=b"PK\x03\x04 not really a zip")).status_code == 415
    assert (await client.post(c["base"], headers=up(c, name="x.doc"), content=b"just text")).status_code == 415


def test_zip_bomb_is_refused():
    import io
    import zipfile

    from app import documents

    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("word/document.xml", b"0" * (110 * 1024 * 1024))  # tiny when compressed, 110 MB when opened
    assert len(buffer.getvalue()) < 1024 * 1024
    assert documents.signature_ok(".docx", buffer.getvalue()) is False
