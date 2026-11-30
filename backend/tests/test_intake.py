from .conftest import ADMIN, INTERNAL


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


async def test_repeat_submission_reuses_client(client, valid):
    await client.post("/v1/intake", json=valid, headers=INTERNAL)
    await client.post("/v1/intake", json={**valid, "services": ["financial-advocacy"], "name": "Test U."}, headers=INTERNAL)
    rows = (await client.get("/v1/admin/intakes", headers=ADMIN)).json()
    assert len(rows) == 2
    assert {r["client"]["id"] for r in rows} == {rows[0]["client"]["id"]}
    assert rows[0]["client"]["name"] == "Test U."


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
