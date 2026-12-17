from .conftest import ADMIN, INTERNAL, REAL_SEND


async def test_creates_intake_and_client(client, valid):
    r = await client.post("/v1/intake", json=valid, headers=INTERNAL)
    assert r.status_code == 200, r.text
    assert r.json()["ok"] is True and r.json()["id"]

    rows = (await client.get("/v1/admin/intakes", headers=ADMIN)).json()
    assert len(rows) == 1
    row = rows[0]
    assert row["client"]["email"] == "test@example.com"
    assert row["services"] == ["career-orchestration", "property-rental"]
    assert row["details"] == {"propCity": "Hyderabad", "propType": "Flat / apartment"}
    assert row["status"] == "new"


async def test_repeat_submission_reuses_client_without_overwriting_profile(client, valid):
    await client.post("/v1/intake", json=valid, headers=INTERNAL)
    await client.post("/v1/intake", json={**valid, "services": ["financial-advocacy"], "name": "Someone Else", "phone": "+1 999 000 1111"}, headers=INTERNAL)
    rows = (await client.get("/v1/admin/intakes", headers=ADMIN)).json()
    assert len(rows) == 2
    assert {r["client"]["id"] for r in rows} == {rows[0]["client"]["id"]}
    # The existing profile is untouched by an unauthenticated resubmission...
    assert {r["client"]["name"] for r in rows} == {"Test User"}
    # ...and staff can see what the second submission claimed.
    second = next(r for r in rows if r["services"] == ["financial-advocacy"])
    assert second["details"]["submittedName"] == "Someone Else"
    assert second["details"]["submittedPhone"] == "+1 999 000 1111"


async def test_requires_internal_token(client, valid):
    r = await client.post("/v1/intake", json=valid)
    assert r.status_code == 401


async def test_validation_errors_use_form_shape(client):
    r = await client.post("/v1/intake", json={"name": "T", "email": "bad", "phone": "1", "services": [], "consentContact": False, "consentLegal": True}, headers=INTERNAL)
    assert r.status_code == 422
    errors = r.json()["errors"]
    assert {"name", "email", "phone", "services", "consentContact"} <= set(errors)


async def test_rejects_unknown_service(client, valid):
    r = await client.post("/v1/intake", json={**valid, "services": ["hack"]}, headers=INTERNAL)
    assert r.status_code == 422 and "services" in r.json()["errors"]


async def test_rejects_sensitive_numbers(client, valid):
    for text in ["my ssn is 123-45-6789", "card 4111 1111 1111 1111", "A-number A123456789"]:
        r = await client.post("/v1/intake", json={**valid, "message": text}, headers=INTERNAL)
        assert r.status_code == 422, text
        assert "message" in r.json()["errors"]
    rows = (await client.get("/v1/admin/intakes", headers=ADMIN)).json()
    assert rows == []


async def test_honeypot_stores_nothing(client, valid):
    r = await client.post("/v1/intake", json={**valid, "website": "spam.example"}, headers=INTERNAL)
    assert r.status_code == 200 and r.json()["ok"] is True
    assert (await client.get("/v1/admin/intakes", headers=ADMIN)).json() == []


async def test_rate_limit(client, valid):
    codes = [(await client.post("/v1/intake", json=valid, headers={**INTERNAL, "X-Client-IP": "9.9.9.9"})).status_code for _ in range(6)]
    assert codes[:5] == [200] * 5 and codes[5] == 429


async def test_admin_requires_key_and_updates_status(client, valid):
    await client.post("/v1/intake", json=valid, headers=INTERNAL)
    assert (await client.get("/v1/admin/intakes")).status_code == 401
    intake_id = (await client.get("/v1/admin/intakes", headers=ADMIN)).json()[0]["id"]
    r = await client.patch(f"/v1/admin/intakes/{intake_id}", json={"status": "contacted"}, headers=ADMIN)
    assert r.status_code == 200 and r.json()["status"] == "contacted"
    filtered = (await client.get("/v1/admin/intakes?status=contacted&service=property-rental", headers=ADMIN)).json()
    assert len(filtered) == 1


async def test_health(client):
    assert (await client.get("/health")).json() == {"ok": True}


async def test_rate_limit_ignores_spoofed_leftmost_forwarded_for(client, valid):
    # Attacker rotates a fake leftmost X-Forwarded-For; our proxy appends the real address (9.9.9.9) last.
    codes = [
        (await client.post("/v1/intake", json=valid, headers={**INTERNAL, "X-Forwarded-For": f"10.0.0.{i}, 9.9.9.9"})).status_code
        for i in range(7)
    ]
    assert 429 in codes, codes


async def test_niw_profile_building_intake_keeps_follow_up_details(client, valid):
    body = {
        **valid,
        "propCity": "",
        "propType": "",
        "services": ["niw-profile-building"],
        "niwField": "Cybersecurity for healthcare systems",
        "niwStage": "Building my profile",
    }
    r = await client.post("/v1/intake", json=body, headers=INTERNAL)
    assert r.status_code == 200, r.text
    row = (await client.get("/v1/admin/intakes", headers=ADMIN)).json()[0]
    assert row["services"] == ["niw-profile-building"]
    assert row["details"] == {"niwField": "Cybersecurity for healthcare systems", "niwStage": "Building my profile"}


async def test_niw_free_text_is_screened_for_sensitive_numbers(client, valid):
    body = {**valid, "services": ["niw-profile-building"], "niwField": "ssn 123-45-6789"}
    r = await client.post("/v1/intake", json=body, headers=INTERNAL)
    assert r.status_code == 422


async def test_research_project_intake_keeps_follow_up_details(client, valid):
    body = {
        **valid,
        "propCity": "",
        "propType": "",
        "services": ["research-academic-projects"],
        "resArea": "Machine learning for climate data",
        "resLevel": "Undergraduate",
    }
    r = await client.post("/v1/intake", json=body, headers=INTERNAL)
    assert r.status_code == 200, r.text
    row = (await client.get("/v1/admin/intakes", headers=ADMIN)).json()[0]
    assert row["services"] == ["research-academic-projects"]
    assert row["details"] == {"resArea": "Machine learning for climate data", "resLevel": "Undergraduate"}


async def test_research_free_text_is_screened_for_sensitive_numbers(client, valid):
    body = {**valid, "services": ["research-academic-projects"], "resArea": "card 4111 1111 1111 1111"}
    r = await client.post("/v1/intake", json=body, headers=INTERNAL)
    assert r.status_code == 422


async def test_ivy_pathway_intake_keeps_follow_up_details(client, valid):
    body = {
        **valid,
        "propCity": "",
        "propType": "",
        "services": ["ivy-league-pathway"],
        "ivyFocus": "Cornell, Penn; computer science",
        "ivyLevel": "Grade 10",
    }
    r = await client.post("/v1/intake", json=body, headers=INTERNAL)
    assert r.status_code == 200, r.text
    row = (await client.get("/v1/admin/intakes", headers=ADMIN)).json()[0]
    assert row["services"] == ["ivy-league-pathway"]
    assert row["details"] == {"ivyFocus": "Cornell, Penn; computer science", "ivyLevel": "Grade 10"}


async def test_ivy_free_text_is_screened_for_sensitive_numbers(client, valid):
    body = {**valid, "services": ["ivy-league-pathway"], "ivyFocus": "ssn 123-45-6789"}
    r = await client.post("/v1/intake", json=body, headers=INTERNAL)
    assert r.status_code == 422


async def test_new_request_emails_the_admin_without_the_message(client, valid, monkeypatch):
    from app import notify

    sent = []
    monkeypatch.setattr(notify, "send_admin_email", lambda subject, body, settings=None: sent.append((subject, body)) or True)
    r = await client.post("/v1/intake", json={**valid, "message": "private story about my case"}, headers=INTERNAL)
    assert r.status_code == 200
    assert len(sent) == 1
    subject, body = sent[0]
    assert "Test User" in subject
    assert "test@example.com" in body and "Career orchestration" in body
    assert "private story" not in body  # free text stays behind the admin login
    assert "A new client" in body


async def test_repeat_request_is_marked_existing_and_honeypot_sends_nothing(client, valid, monkeypatch):
    from app import notify

    sent = []
    monkeypatch.setattr(notify, "send_admin_email", lambda subject, body, settings=None: sent.append(body) or True)
    await client.post("/v1/intake", json=valid, headers=INTERNAL)
    await client.post("/v1/intake", json=valid, headers=INTERNAL)
    await client.post("/v1/intake", json={**valid, "website": "http://spam.example"}, headers=INTERNAL)
    assert len(sent) == 2
    assert "A new client" in sent[0] and "An existing client" in sent[1]


async def test_mail_failure_never_breaks_the_submission(client, valid, monkeypatch):
    import smtplib

    from app import notify

    def boom(*a, **k):
        raise smtplib.SMTPException("down")

    monkeypatch.setattr(notify, "_send", REAL_SEND)  # exercise the real sender against a broken SMTP server
    monkeypatch.setattr(notify.smtplib, "SMTP", boom)
    monkeypatch.setattr(notify.get_settings(), "admin_notify_email", "owner@example.com")
    r = await client.post("/v1/intake", json=valid, headers=INTERNAL)
    assert r.status_code == 200 and r.json()["ok"] is True


def test_subject_cannot_inject_headers():
    from app.notify import _clean

    assert "\n" not in _clean("Evil\r\nBcc: x@y.z") and "\r" not in _clean("a\r\nb")


async def test_client_gets_confirmation_with_services_whatsapp_and_admin_email(client, valid, monkeypatch):
    from app import notify

    sent = []
    s = notify.get_settings()
    monkeypatch.setattr(s, "whatsapp_number", "+1 (214) 892-0160")
    monkeypatch.setattr(s, "contact_email", "admin@nri360.test")
    monkeypatch.setattr(notify, "_send", lambda to, subject, body, settings, reply_to="": sent.append((to, subject, body, reply_to)) or True)
    r = await client.post("/v1/intake", json=valid, headers=INTERNAL)
    assert r.status_code == 200
    mails = {m[0]: m for m in sent}
    to, subject, body, reply_to = mails["test@example.com"]
    assert "Career orchestration" in body and "Rental management" in body  # readable service names, not slugs
    assert "https://wa.me/12148920160?text=" in body
    assert "admin@nri360.test" in body and reply_to == "admin@nri360.test"
    assert "If you did not submit this request" in body


async def test_confirmation_is_capped_to_one_per_client_per_hour(client, valid, monkeypatch):
    from app import notify

    sent = []
    monkeypatch.setattr(notify, "_send", lambda to, subject, body, settings, reply_to="": sent.append(to) or True)
    for _ in range(3):
        await client.post("/v1/intake", json=valid, headers=INTERNAL)
    assert sent.count("test@example.com") == 1


async def test_honeypot_sends_no_confirmation(client, valid, monkeypatch):
    from app import notify

    sent = []
    monkeypatch.setattr(notify, "_send", lambda *a, **k: sent.append(a) or True)
    await client.post("/v1/intake", json={**valid, "website": "x"}, headers=INTERNAL)
    assert sent == []


def test_every_service_has_a_readable_label():
    from app.notify import SERVICE_LABELS
    from app.schemas import SERVICES

    assert set(SERVICE_LABELS) == SERVICES


def test_declined_service_email_is_polite_and_has_contact_details(monkeypatch):
    from app import notify

    sent = []
    s = notify.get_settings()
    monkeypatch.setattr(s, "contact_email", "admin@nri360.test")
    monkeypatch.setattr(s, "whatsapp_number", "12148920160")
    monkeypatch.setattr(notify, "_send", lambda to, subject, body, settings, reply_to="": sent.append((to, subject, body)) or True)
    notify.notify_service_decision(name="Ravi Kumar", email="ravi@example.com", service="admissions", decision="rejected")
    to, subject, body = sent[0]
    assert to == "ravi@example.com" and "update on your request" in subject
    assert "admin@nri360.test" in body and "wa.me/12148920160" in body
