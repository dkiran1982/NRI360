import re
import uuid
from datetime import datetime
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response, status
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator
from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.exc import IntegrityError

from ..admin_auth import (
    SESSION_COOKIE,
    SESSION_TTL_SECONDS,
    hash_password,
    hash_session_token,
    new_session_token,
    require_current_admin,
    require_owner,
    require_vertical_manager,
    session_expiration,
    verify_password,
)
from ..catalog import BLOG_CATEGORIES, SERVICE_SLUGS, VERTICAL_KEYS
from ..access import ALL_SERVICES, ALL_VERTICALS, managed_services
from ..config import get_settings
from ..db import get_session
from ..models import AdminSession, AdminUser, BlogComment, BlogPost
from ..security import client_ip, limiter, require_internal_token

CommentStatus = Literal["pending", "approved", "rejected"]
AdminRole = Literal["owner", "super_user", "admin"]
Vertical = Literal[VERTICAL_KEYS]  # type: ignore[valid-type]  # built from catalog.json
Service = Literal[SERVICE_SLUGS]  # type: ignore[valid-type]  # built from catalog.json
_USERNAME = re.compile(r"^[a-z0-9][a-z0-9._-]{2,63}$")
_DUMMY_PASSWORD_HASH = hash_password("invalid-login-timing-password")


def _check_category(value: str) -> str:
    if value and value not in BLOG_CATEGORIES:
        raise ValueError("Choose one of the listed categories.")
    return value


def _clean_tags(value: list[str]) -> list[str]:
    """Trim, drop blanks and repeats (ignoring case), and keep at most six short tags."""
    seen: set[str] = set()
    tags: list[str] = []
    for raw in value:
        tag = " ".join(str(raw).split())
        if not tag:
            continue
        if len(tag) > 30:
            raise ValueError("Each tag can have at most 30 characters.")
        if tag.lower() not in seen:
            seen.add(tag.lower())
            tags.append(tag)
    if len(tags) > 6:
        raise ValueError("Use at most 6 tags.")
    return tags


class PostFields(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    title: str = Field(min_length=3, max_length=200)
    excerpt: str = Field(default="", max_length=500)
    body: str = Field(min_length=1, max_length=50000)
    category: str = Field(default="", max_length=60)
    tags: list[str] = Field(default_factory=list)
    # Optional text for search results. Search engines show about 60 and 160 characters, so keep within that.
    meta_title: str = Field(default="", max_length=70)
    meta_description: str = Field(default="", max_length=200)
    published: bool = False

    @field_validator("category")
    @classmethod
    def valid_category(cls, value: str) -> str:
        return _check_category(value)

    @field_validator("tags")
    @classmethod
    def valid_tags(cls, value: list[str]) -> list[str]:
        return _clean_tags(value)


class PostUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    title: str | None = Field(default=None, min_length=3, max_length=200)
    excerpt: str | None = Field(default=None, max_length=500)
    body: str | None = Field(default=None, min_length=1, max_length=50000)
    author: str | None = Field(default=None, min_length=2, max_length=120)
    category: str | None = Field(default=None, max_length=60)
    tags: list[str] | None = None
    meta_title: str | None = Field(default=None, max_length=70)
    meta_description: str | None = Field(default=None, max_length=200)
    published: bool | None = None

    @field_validator("category")
    @classmethod
    def valid_category(cls, value: str | None) -> str | None:
        return None if value is None else _check_category(value.strip())

    @field_validator("tags")
    @classmethod
    def valid_tags(cls, value: list[str] | None) -> list[str] | None:
        return None if value is None else _clean_tags(value)

    @model_validator(mode="after")
    def reject_null_values(self):
        if any(getattr(self, field) is None for field in self.model_fields_set):
            raise ValueError("Updated fields cannot be null")
        return self


class CommentIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    name: str = Field(min_length=2, max_length=80)
    body: str = Field(min_length=3, max_length=2000)


class CommentStatusIn(BaseModel):
    status: CommentStatus


class AdminLogin(BaseModel):
    username: str = Field(min_length=3, max_length=64)
    password: str = Field(min_length=1, max_length=128)

    @field_validator("username")
    @classmethod
    def normalize_username(cls, value: str) -> str:
        return value.strip().lower()


class AdminAccountCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    username: str = Field(min_length=3, max_length=64)
    display_name: str = Field(min_length=2, max_length=120)
    password: str = Field(min_length=12, max_length=128)
    role: AdminRole = "admin"
    verticals: list[Vertical] = Field(default_factory=list)
    service: Service | None = None
    is_active: bool = True

    @field_validator("username")
    @classmethod
    def normalize_username(cls, value: str) -> str:
        value = value.strip().lower()
        if not _USERNAME.fullmatch(value):
            raise ValueError("Use 3–64 lowercase letters, numbers, dots, underscores or hyphens.")
        return value

    @field_validator("display_name")
    @classmethod
    def trim_display_name(cls, value: str) -> str:
        value = value.strip()
        if len(value) < 2:
            raise ValueError("Display name must contain at least 2 characters.")
        return value

    @model_validator(mode="after")
    def validate_role_scope(self):
        validate_role_scope(self.role, self.verticals, self.service)
        return self


class AdminAccountUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    username: str | None = Field(default=None, min_length=3, max_length=64)
    display_name: str | None = Field(default=None, min_length=2, max_length=120)
    password: str | None = Field(default=None, min_length=12, max_length=128)
    role: AdminRole | None = None
    verticals: list[Vertical] | None = None
    service: Service | None = None
    is_active: bool | None = None

    @field_validator("username")
    @classmethod
    def normalize_username(cls, value: str | None) -> str | None:
        if value is None:
            return None
        value = value.strip().lower()
        if not _USERNAME.fullmatch(value):
            raise ValueError("Use 3–64 lowercase letters, numbers, dots, underscores or hyphens.")
        return value

    @field_validator("display_name")
    @classmethod
    def trim_display_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        value = value.strip()
        if len(value) < 2:
            raise ValueError("Display name must contain at least 2 characters.")
        return value

    @model_validator(mode="after")
    def reject_null_values(self):
        if any(
            getattr(self, field) is None and field != "service"
            for field in self.model_fields_set
        ):
            raise ValueError("Updated fields cannot be null")
        if not self.model_fields_set:
            raise ValueError("Provide at least one field to update")
        return self


class PostOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    slug: str
    title: str
    excerpt: str
    body: str
    author: str
    category: str
    tags: list[str]
    meta_title: str
    meta_description: str
    published: bool
    created_at: datetime
    updated_at: datetime


class CommentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    post_id: uuid.UUID
    name: str
    body: str
    status: str
    created_at: datetime


class AdminAccountOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    username: str
    display_name: str
    role: str
    verticals: list[str]
    service: str | None
    is_active: bool
    created_at: datetime


class PostDetail(PostOut):
    comments: list[CommentOut] = Field(default_factory=list)


def make_slug(title: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
    return slug[:150].rstrip("-") or "article"


async def unique_slug(session: AsyncSession, title: str) -> str:
    """A readable address from the title, with a short number added only if that address is taken."""
    base = make_slug(title)
    slug, n = base, 2
    while (await session.execute(select(BlogPost.id).where(BlogPost.slug == slug))).first() is not None:
        suffix = f"-{n}"
        slug, n = f"{base[: 150 - len(suffix)].rstrip('-')}{suffix}", n + 1
    return slug


def validate_role_scope(role: str, verticals: list[str], service: str | None) -> None:
    if role == "owner":
        valid = not verticals and service is None
    elif role == "super_user":
        valid = bool(verticals) and set(verticals) <= ALL_VERTICALS and service is None
    elif role == "admin":
        valid = not verticals and service in ALL_SERVICES
    else:
        valid = False
    if not valid:
        raise ValueError("Assign owner no scope, super users one or more verticals, and admins one service.")


public_router = APIRouter(
    prefix="/v1/blog",
    tags=["blog"],
    dependencies=[Depends(require_internal_token)],
)
auth_router = APIRouter(
    prefix="/v1/admin/blog/auth",
    tags=["admin blog auth"],
    dependencies=[Depends(require_internal_token)],
)
admin_router = APIRouter(prefix="/v1/admin/blog", tags=["admin blog"])


@auth_router.post("/login", response_model=AdminAccountOut)
async def admin_login(
    body: AdminLogin,
    request: Request,
    response: Response,
    session: AsyncSession = Depends(get_session),
):
    ip = client_ip(request)
    if not limiter.allow(f"admin-login:{ip}"):
        raise HTTPException(429, "Too many sign-in attempts. Please try again later.")
    admin = (
        await session.execute(select(AdminUser).where(AdminUser.username == body.username))
    ).scalar_one_or_none()
    encoded_hash = admin.password_hash if admin else _DUMMY_PASSWORD_HASH
    password_valid = verify_password(body.password, encoded_hash)
    if admin is None or not admin.is_active or not password_valid:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid username or password")

    token = new_session_token()
    session.add(
        AdminSession(
            admin_id=admin.id,
            token_hash=hash_session_token(token),
            expires_at=session_expiration(),
        )
    )
    await session.commit()
    response.set_cookie(
        key=SESSION_COOKIE,
        value=token,
        max_age=SESSION_TTL_SECONDS,
        httponly=True,
        secure=get_settings().is_production,
        samesite="lax",
        path="/api/blog",
    )
    return admin


@auth_router.get("/me", response_model=AdminAccountOut)
async def current_admin_profile(admin: AdminUser = Depends(require_current_admin)):
    return admin


@auth_router.post("/logout", status_code=204)
async def admin_logout(
    request: Request,
    response: Response,
    session: AsyncSession = Depends(get_session),
):
    token = request.cookies.get(SESSION_COOKIE)
    if token:
        await session.execute(
            delete(AdminSession).where(AdminSession.token_hash == hash_session_token(token))
        )
        await session.commit()
    response.delete_cookie(
        key=SESSION_COOKIE,
        httponly=True,
        secure=get_settings().is_production,
        samesite="lax",
        path="/api/blog",
    )


@admin_router.get("/accounts", response_model=list[AdminAccountOut])
async def list_admin_accounts(
    session: AsyncSession = Depends(get_session),
    current_admin: AdminUser = Depends(require_vertical_manager),
):
    query = select(AdminUser)
    if current_admin.role != "owner":
        services = managed_services(current_admin)
        query = query.where(AdminUser.role == "admin", AdminUser.service.in_(services))
    result = await session.execute(query.order_by(AdminUser.display_name.asc()))
    return result.scalars().all()


@admin_router.post("/accounts", response_model=AdminAccountOut, status_code=201)
async def create_admin_account(
    body: AdminAccountCreate,
    session: AsyncSession = Depends(get_session),
    current_admin: AdminUser = Depends(require_vertical_manager),
):
    if current_admin.role != "owner":
        if body.role != "admin" or body.service not in managed_services(current_admin):
            raise HTTPException(403, "Super users may create service admins only within their assigned verticals")
    existing = (
        await session.execute(select(AdminUser.id).where(AdminUser.username == body.username))
    ).scalar_one_or_none()
    if existing is not None:
        raise HTTPException(409, "That username is already in use")
    admin = AdminUser(
        username=body.username,
        display_name=body.display_name,
        password_hash=hash_password(body.password),
        role=body.role,
        verticals=list(dict.fromkeys(body.verticals)),
        service=body.service,
        is_active=body.is_active,
    )
    session.add(admin)
    try:
        await session.commit()
    except IntegrityError as exc:
        await session.rollback()
        raise HTTPException(409, "That username is already in use") from exc
    await session.refresh(admin)
    return admin


@admin_router.patch("/accounts/{admin_id}", response_model=AdminAccountOut)
async def update_admin_account(
    admin_id: uuid.UUID,
    body: AdminAccountUpdate,
    session: AsyncSession = Depends(get_session),
    current_admin: AdminUser = Depends(require_vertical_manager),
):
    admin = await session.get(AdminUser, admin_id)
    if admin is None:
        raise HTTPException(404, "Admin account not found")
    changes = body.model_dump(exclude_unset=True)
    if current_admin.role == "super_user":
        assigned_services = managed_services(current_admin)
        if admin.role != "admin" or admin.service not in assigned_services:
            raise HTTPException(404, "Admin account not found")
        requested_role = changes.get("role", admin.role)
        requested_service = changes.get("service", admin.service)
        if requested_role != "admin" or requested_service not in assigned_services:
            raise HTTPException(403, "Super users may manage service admins only within their assigned verticals")

    username = changes.get("username")
    if username and username != admin.username:
        existing = (
            await session.execute(select(AdminUser.id).where(AdminUser.username == username))
        ).scalar_one_or_none()
        if existing is not None:
            raise HTTPException(409, "That username is already in use")

    next_role = changes.get("role", admin.role)
    next_verticals = changes.get("verticals", admin.verticals or [])
    next_service = changes.get("service", admin.service)
    try:
        validate_role_scope(next_role, next_verticals, next_service)
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc
    next_active = changes.get("is_active", admin.is_active)
    role_changed = next_role != admin.role
    scope_changed = next_verticals != (admin.verticals or []) or next_service != admin.service
    if admin.role == "owner" and admin.is_active and (next_role != "owner" or not next_active):
        other_owners = await session.scalar(
            select(func.count())
            .select_from(AdminUser)
            .where(
                AdminUser.id != admin.id,
                AdminUser.role == "owner",
                AdminUser.is_active.is_(True),
            )
        )
        if not other_owners:
            raise HTTPException(409, "At least one active owner account must remain")

    password = changes.pop("password", None)
    for field, value in changes.items():
        setattr(admin, field, value)
    if password is not None:
        admin.password_hash = hash_password(password)
    if password is not None or role_changed or scope_changed or not next_active:
        await session.execute(delete(AdminSession).where(AdminSession.admin_id == admin.id))
    try:
        await session.commit()
    except IntegrityError as exc:
        await session.rollback()
        raise HTTPException(409, "That username is already in use") from exc
    await session.refresh(admin)
    return admin


@public_router.get("/posts", response_model=list[PostOut])
async def list_published_posts(
    category: str | None = Query(default=None, max_length=60),
    session: AsyncSession = Depends(get_session),
):
    query = select(BlogPost).where(BlogPost.published.is_(True))
    if category:
        query = query.where(BlogPost.category == category)
    result = await session.execute(query.order_by(BlogPost.created_at.desc()))
    return result.scalars().all()


@public_router.get("/posts/{slug}", response_model=PostDetail)
async def get_published_post(slug: str, session: AsyncSession = Depends(get_session)):
    post = (
        await session.execute(
            select(BlogPost).where(BlogPost.slug == slug, BlogPost.published.is_(True))
        )
    ).scalar_one_or_none()
    if post is None:
        raise HTTPException(404, "Post not found")
    comments = (
        await session.execute(
            select(BlogComment)
            .where(BlogComment.post_id == post.id, BlogComment.status == "approved")
            .order_by(BlogComment.created_at.asc())
        )
    ).scalars().all()
    return {**PostOut.model_validate(post).model_dump(), "comments": comments}


@public_router.post("/posts/{slug}/comments", response_model=CommentOut, status_code=201)
async def create_comment(
    slug: str,
    body: CommentIn,
    request: Request,
    session: AsyncSession = Depends(get_session),
):
    ip = client_ip(request)
    if not limiter.allow(f"blog:{ip}"):
        raise HTTPException(429, "Too many comments. Please try again later.")
    post = (
        await session.execute(
            select(BlogPost).where(BlogPost.slug == slug, BlogPost.published.is_(True))
        )
    ).scalar_one_or_none()
    if post is None:
        raise HTTPException(404, "Post not found")
    comment = BlogComment(post_id=post.id, name=body.name, body=body.body, status="pending")
    session.add(comment)
    await session.commit()
    await session.refresh(comment)
    return comment


@admin_router.get("/posts", response_model=list[PostOut])
async def list_all_posts(
    session: AsyncSession = Depends(get_session),
    _: AdminUser = Depends(require_owner),
):
    result = await session.execute(select(BlogPost).order_by(BlogPost.created_at.desc()))
    return result.scalars().all()


@admin_router.post("/posts", response_model=PostOut, status_code=201)
async def create_post(
    body: PostFields,
    session: AsyncSession = Depends(get_session),
    admin: AdminUser = Depends(require_owner),
):
    post = BlogPost(
        slug=await unique_slug(session, body.title),
        author=admin.display_name,
        **body.model_dump(),
    )
    session.add(post)
    await session.commit()
    await session.refresh(post)
    return post


@admin_router.patch("/posts/{post_id}", response_model=PostOut)
async def update_post(
    post_id: uuid.UUID,
    body: PostUpdate,
    session: AsyncSession = Depends(get_session),
    _: AdminUser = Depends(require_owner),
):
    post = await session.get(BlogPost, post_id)
    if post is None:
        raise HTTPException(404, "Post not found")
    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(post, field, value)
    await session.commit()
    await session.refresh(post)
    return post


@admin_router.delete("/posts/{post_id}", status_code=204)
async def delete_post(
    post_id: uuid.UUID,
    session: AsyncSession = Depends(get_session),
    _: AdminUser = Depends(require_owner),
):
    post = await session.get(BlogPost, post_id)
    if post is None:
        raise HTTPException(404, "Post not found")
    await session.delete(post)
    await session.commit()


@admin_router.get("/comments", response_model=list[CommentOut])
async def list_comments(
    status: CommentStatus | None = None,
    limit: int = Query(100, ge=1, le=200),
    offset: int = Query(0, ge=0),
    session: AsyncSession = Depends(get_session),
    _: AdminUser = Depends(require_owner),
):
    query = select(BlogComment).order_by(BlogComment.created_at.desc())
    if status:
        query = query.where(BlogComment.status == status)
    result = await session.execute(query.limit(limit).offset(offset))
    return result.scalars().all()


@admin_router.patch("/comments/{comment_id}", response_model=CommentOut)
async def moderate_comment(
    comment_id: uuid.UUID,
    body: CommentStatusIn,
    session: AsyncSession = Depends(get_session),
    _: AdminUser = Depends(require_owner),
):
    comment = await session.get(BlogComment, comment_id)
    if comment is None:
        raise HTTPException(404, "Comment not found")
    comment.status = body.status
    await session.commit()
    await session.refresh(comment)
    return comment
