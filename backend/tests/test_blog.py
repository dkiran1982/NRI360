from .conftest import INTERNAL
import pytest


async def add_account(session_factory, username, display_name, role):
    from app.admin_auth import hash_password
    from app.models import AdminUser

    async with session_factory() as session:
        account = AdminUser(
            username=username,
            display_name=display_name,
            password_hash=hash_password("test-password-123"),
            role=role,
            verticals=["career"] if role == "super_user" else [],
            service="career-orchestration" if role == "admin" else None,
        )
        session.add(account)
        await session.commit()
        await session.refresh(account)
        return account.id


async def login(client, username, password="test-password-123"):
    response = await client.post(
        "/v1/admin/blog/auth/login",
        headers=INTERNAL,
        json={"username": username, "password": password},
    )
    assert response.status_code == 200, response.text
    cookie = response.headers["set-cookie"].split(";", 1)[0]
    return {**INTERNAL, "Cookie": cookie}, response.json()


async def test_owner_manages_accounts_and_service_admin_is_limited_to_cases(client):
    from app.db import SessionLocal

    owner_id = await add_account(SessionLocal, "owner", "Site Owner", "owner")
    owner_headers, owner_profile = await login(client, "OWNER")
    assert owner_profile["id"] == str(owner_id)
    assert owner_profile["role"] == "owner"
    assert "password_hash" not in owner_profile

    created_account = await client.post(
        "/v1/admin/blog/accounts",
        headers=owner_headers,
        json={
            "username": "writer",
            "display_name": "Blog Writer",
            "password": "new-writer-password-123",
            "service": "career-orchestration",
        },
    )
    assert created_account.status_code == 201, created_account.text
    writer = created_account.json()
    assert writer["role"] == "admin"
    assert "password_hash" not in writer

    writer_headers, _ = await login(client, "writer", "new-writer-password-123")
    denied = await client.get("/v1/admin/blog/accounts", headers=writer_headers)
    assert denied.status_code == 403

    denied_post = await client.post(
        "/v1/admin/blog/posts",
        headers=writer_headers,
        json={
            "title": "NRI planning update",
            "excerpt": "A useful update",
            "body": "First paragraph.\n\nSecond paragraph.",
            "published": False,
        },
    )
    assert denied_post.status_code == 403

    post_response = await client.post(
        "/v1/admin/blog/posts",
        headers=owner_headers,
        json={
            "title": "NRI planning update",
            "excerpt": "A useful update",
            "body": "First paragraph.\n\nSecond paragraph.",
            "published": False,
        },
    )
    assert post_response.status_code == 201, post_response.text
    post = post_response.json()
    assert post["author"] == "Site Owner"
    assert post["slug"] == "nri-planning-update"
    assert post["category"] == "" and post["tags"] == []
    assert (await client.get("/v1/blog/posts", headers=INTERNAL)).json() == []

    published = await client.patch(
        f"/v1/admin/blog/posts/{post['id']}",
        headers=owner_headers,
        json={"published": True},
    )
    assert published.status_code == 200 and published.json()["published"] is True
    comment_response = await client.post(
        f"/v1/blog/posts/{post['slug']}/comments",
        headers=INTERNAL,
        json={"name": "Reader One", "body": "Thanks for sharing this."},
    )
    assert comment_response.status_code == 201
    comment = comment_response.json()
    assert comment["status"] == "pending"
    article = await client.get(f"/v1/blog/posts/{post['slug']}", headers=INTERNAL)
    assert article.status_code == 200 and article.json()["comments"] == []

    pending = await client.get("/v1/admin/blog/comments?status=pending", headers=owner_headers)
    assert len(pending.json()) == 1
    approved = await client.patch(
        f"/v1/admin/blog/comments/{comment['id']}",
        headers=owner_headers,
        json={"status": "approved"},
    )
    assert approved.status_code == 200
    article = await client.get(f"/v1/blog/posts/{post['slug']}", headers=INTERNAL)
    assert article.json()["comments"][0]["body"] == "Thanks for sharing this."

    edited = await client.patch(
        f"/v1/admin/blog/accounts/{writer['id']}",
        headers=owner_headers,
        json={"display_name": "News Editor", "password": "updated-writer-password-456"},
    )
    assert edited.status_code == 200
    assert edited.json()["display_name"] == "News Editor"
    assert (await client.get("/v1/admin/blog/posts", headers=writer_headers)).status_code == 401
    new_writer_headers, _ = await login(client, "writer", "updated-writer-password-456")
    assert (await client.get("/v1/admin/blog/posts", headers=new_writer_headers)).status_code == 403

    deactivated = await client.patch(
        f"/v1/admin/blog/accounts/{writer['id']}",
        headers=owner_headers,
        json={"is_active": False},
    )
    assert deactivated.status_code == 200 and deactivated.json()["is_active"] is False
    assert (await client.get("/v1/admin/blog/posts", headers=new_writer_headers)).status_code == 401
    assert (await client.post(
        "/v1/admin/blog/auth/login",
        headers=INTERNAL,
        json={"username": "writer", "password": "updated-writer-password-456"},
    )).status_code == 401

    assert (await client.delete(f"/v1/admin/blog/posts/{post['id']}", headers=owner_headers)).status_code == 204
    assert (await client.get(f"/v1/blog/posts/{post['slug']}", headers=INTERNAL)).status_code == 404


async def test_admin_requires_named_account_and_preserves_an_owner(client):
    from app.db import SessionLocal

    owner_id = await add_account(SessionLocal, "owner", "Site Owner", "owner")
    regular_id = await add_account(SessionLocal, "writer", "Blog Writer", "admin")
    assert (await client.get("/v1/admin/blog/posts", headers=INTERNAL)).status_code == 401
    super_headers, _ = await login(client, "owner")

    last_super_admin = await client.patch(
        f"/v1/admin/blog/accounts/{owner_id}",
        headers=super_headers,
        json={"is_active": False},
    )
    assert last_super_admin.status_code == 409
    assert (await client.patch(
        f"/v1/admin/blog/accounts/{regular_id}",
        headers=super_headers,
        json={"username": "owner"},
    )).status_code == 409

    duplicate = await client.post(
        "/v1/admin/blog/accounts",
        headers=super_headers,
        json={
            "username": "writer",
            "display_name": "Duplicate",
            "password": "valid-password-123",
            "service": "career-orchestration",
        },
    )
    assert duplicate.status_code == 409


async def test_login_rejects_bad_credentials_and_requires_internal_token(client):
    from app.db import SessionLocal

    await add_account(SessionLocal, "owner", "Site Owner", "owner")
    assert (await client.post(
        "/v1/admin/blog/auth/login",
        json={"username": "owner", "password": "wrong-password"},
    )).status_code == 401
    assert (await client.post(
        "/v1/admin/blog/auth/login",
        headers=INTERNAL,
        json={"username": "missing", "password": "wrong-password"},
    )).status_code == 401


async def test_logout_revokes_browser_session(client):
    from app.db import SessionLocal

    await add_account(SessionLocal, "owner", "Site Owner", "owner")
    headers, _ = await login(client, "owner")
    assert (await client.get("/v1/admin/blog/auth/me", headers=headers)).status_code == 200
    assert (await client.post("/v1/admin/blog/auth/logout", headers=headers)).status_code == 204
    assert (await client.get("/v1/admin/blog/auth/me", headers=headers)).status_code == 401


async def test_bootstrap_creates_only_the_first_owner(client, monkeypatch):
    from app.bootstrap_admin import create_first_owner

    prompts = iter(["Site Owner", "owner"])
    passwords = iter(["bootstrap-password-123", "bootstrap-password-123"])
    monkeypatch.setattr("builtins.input", lambda _: next(prompts))
    monkeypatch.setattr("app.bootstrap_admin.getpass", lambda _: next(passwords))

    await create_first_owner()
    _, profile = await login(client, "owner", "bootstrap-password-123")
    assert profile["role"] == "owner"
    with pytest.raises(SystemExit, match="Admin accounts already exist"):
        await create_first_owner()


async def _owner_headers(client):
    from app.db import SessionLocal

    await add_account(SessionLocal, "seo-owner", "Site Owner", "owner")
    headers, _ = await login(client, "seo-owner")
    return headers


async def test_posts_carry_category_tags_and_search_text(client):
    headers = await _owner_headers(client)
    created = await client.post(
        "/v1/admin/blog/posts",
        headers=headers,
        json={
            "title": "Buying property in India from the US",
            "excerpt": "A checklist.",
            "body": "## Step one\n\nCheck the title.",
            "category": "property-in-india",
            "tags": ["Buying property", " NRI property ", "buying property", ""],
            "meta_title": "Buying Property in India from the US: A Checklist",
            "meta_description": "A step-by-step checklist for NRIs buying property in India.",
            "published": True,
        },
    )
    assert created.status_code == 201, created.text
    post = created.json()
    assert post["category"] == "property-in-india"
    assert post["tags"] == ["Buying property", "NRI property"]
    assert post["meta_title"].startswith("Buying Property")

    other = await client.post(
        "/v1/admin/blog/posts",
        headers=headers,
        json={"title": "Press release basics", "body": "Text.", "category": "community-and-pr", "published": True},
    )
    assert other.status_code == 201

    everything = (await client.get("/v1/blog/posts", headers=INTERNAL)).json()
    assert len(everything) == 2
    only_property = (await client.get("/v1/blog/posts?category=property-in-india", headers=INTERNAL)).json()
    assert [p["slug"] for p in only_property] == ["buying-property-in-india-from-the-us"]
    assert (await client.get("/v1/blog/posts?category=money-and-tax", headers=INTERNAL)).json() == []


async def test_post_validation_and_clean_addresses(client):
    headers = await _owner_headers(client)
    base = {"title": "Same title", "body": "Text.", "published": True}
    first = await client.post("/v1/admin/blog/posts", headers=headers, json=base)
    second = await client.post("/v1/admin/blog/posts", headers=headers, json=base)
    assert first.json()["slug"] == "same-title"
    assert second.json()["slug"] == "same-title-2"

    bad_category = await client.post("/v1/admin/blog/posts", headers=headers, json={**base, "category": "astrology"})
    assert bad_category.status_code == 422
    too_many = await client.post("/v1/admin/blog/posts", headers=headers, json={**base, "tags": [f"t{i}" for i in range(7)]})
    assert too_many.status_code == 422
    long_tag = await client.post("/v1/admin/blog/posts", headers=headers, json={**base, "tags": ["x" * 31]})
    assert long_tag.status_code == 422

    edited = await client.patch(
        f"/v1/admin/blog/posts/{first.json()['id']}",
        headers=headers,
        json={"category": "money-and-tax", "tags": ["FBAR"]},
    )
    assert edited.status_code == 200
    assert edited.json()["category"] == "money-and-tax" and edited.json()["tags"] == ["FBAR"]
    cleared = await client.patch(f"/v1/admin/blog/posts/{first.json()['id']}", headers=headers, json={"category": ""})
    assert cleared.status_code == 200 and cleared.json()["category"] == ""
