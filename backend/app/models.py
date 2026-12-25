import uuid
from datetime import datetime, timezone

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Index, Integer, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .db import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Client(Base):
    """A person who contacted NRI360. One row per email address."""

    __tablename__ = "clients"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(200), unique=True, index=True)
    phone: Mapped[str] = mapped_column(String(40))
    contact_pref: Mapped[str] = mapped_column(String(20), default="WhatsApp")
    city: Mapped[str] = mapped_column(String(120), default="")
    visa_status: Mapped[str] = mapped_column(String(40), default="Other")
    # Optional portal password. Email-code sign-in always works and is how a password is created or reset.
    password_hash: Mapped[str | None] = mapped_column(String(256), nullable=True)
    password_failed_attempts: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    password_locked_until: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    @property
    def has_password(self) -> bool:
        return bool(self.password_hash)

    intakes: Mapped[list["Intake"]] = relationship(back_populates="client", cascade="all, delete-orphan")


class Intake(Base):
    """One submission of the client profile form."""

    __tablename__ = "intakes"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    client_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("clients.id", ondelete="CASCADE"), index=True)
    status: Mapped[str] = mapped_column(String(20), default="new", index=True)  # new, contacted, qualified, closed
    details: Mapped[dict] = mapped_column(JSON, default=dict)  # EB-1A, NIW, research, Ivy pathway, admissions and property follow-up answers
    urgency: Mapped[str] = mapped_column(String(60), default="")
    source: Mapped[str] = mapped_column(String(60), default="")
    plan: Mapped[str] = mapped_column(String(40), default="")
    message: Mapped[str] = mapped_column(Text, default="")
    consent_contact: Mapped[bool] = mapped_column(Boolean)
    consent_legal: Mapped[bool] = mapped_column(Boolean)
    ip_hash: Mapped[str] = mapped_column(String(64), default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)

    client: Mapped[Client] = relationship(back_populates="intakes")
    services: Mapped[list["IntakeService"]] = relationship(back_populates="intake", cascade="all, delete-orphan", lazy="selectin")


class IntakeService(Base):
    """A service picked on an intake (one row per checkbox)."""

    __tablename__ = "intake_services"
    __table_args__ = (Index("ix_intake_services_service", "service"),)

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    intake_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("intakes.id", ondelete="CASCADE"), index=True)
    service: Mapped[str] = mapped_column(String(60))
    approval_status: Mapped[str] = mapped_column(String(20), default="pending", server_default="pending", index=True)
    workflow_status: Mapped[str] = mapped_column(String(20), default="new", server_default="new", index=True)

    intake: Mapped[Intake] = relationship(back_populates="services")
    messages: Mapped[list["CaseMessage"]] = relationship(back_populates="intake_service", cascade="all, delete-orphan")


class ClientLoginCode(Base):
    """A short-lived, single-use email verification code."""

    __tablename__ = "client_login_codes"
    __table_args__ = (Index("ix_client_login_codes_client_id", "client_id"),)

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    client_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("clients.id", ondelete="CASCADE"))
    code_hash: Mapped[str] = mapped_column(String(64))
    attempts: Mapped[int] = mapped_column(default=0)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class ClientSession(Base):
    """A revocable, hashed token for an authenticated client browser session."""

    __tablename__ = "client_sessions"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    client_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("clients.id", ondelete="CASCADE"), index=True)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class BlogPost(Base):
    """An article or news post published on the public website."""

    __tablename__ = "blog_posts"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    slug: Mapped[str] = mapped_column(String(180), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(200))
    excerpt: Mapped[str] = mapped_column(String(500), default="")
    body: Mapped[str] = mapped_column(Text)
    author: Mapped[str] = mapped_column(String(120))
    # Search and filing details. The category is a slug from catalog.json; empty means uncategorized.
    category: Mapped[str] = mapped_column(String(60), default="", server_default="", index=True)
    tags: Mapped[list[str]] = mapped_column(JSON, default=list)
    meta_title: Mapped[str] = mapped_column(String(70), default="", server_default="")
    meta_description: Mapped[str] = mapped_column(String(200), default="", server_default="")
    published: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    comments: Mapped[list["BlogComment"]] = relationship(back_populates="post", cascade="all, delete-orphan")


class BlogComment(Base):
    """A reader comment, held for admin moderation before publication."""

    __tablename__ = "blog_comments"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    post_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("blog_posts.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(80))
    body: Mapped[str] = mapped_column(String(2000))
    status: Mapped[str] = mapped_column(String(20), default="pending", index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)

    post: Mapped[BlogPost] = relationship(back_populates="comments")


class AdminUser(Base):
    """A named owner, vertical manager, or service administrator."""

    __tablename__ = "admin_users"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    username: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    display_name: Mapped[str] = mapped_column(String(120))
    password_hash: Mapped[str] = mapped_column(String(256))
    role: Mapped[str] = mapped_column(String(20), default="admin", index=True)
    verticals: Mapped[list[str]] = mapped_column(JSON, default=list)
    service: Mapped[str | None] = mapped_column(String(60), nullable=True, index=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    sessions: Mapped[list["AdminSession"]] = relationship(back_populates="admin", cascade="all, delete-orphan")


class CaseMessage(Base):
    """A message visible to the client and authorized admins for one approved service request."""

    __tablename__ = "case_messages"
    __table_args__ = (
        Index("ix_case_messages_service_created", "intake_service_id", "created_at"),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    intake_service_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("intake_services.id", ondelete="CASCADE"), index=True)
    sender_role: Mapped[str] = mapped_column(String(20))
    sender_admin_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("admin_users.id", ondelete="SET NULL"), nullable=True)
    sender_client_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("clients.id", ondelete="SET NULL"), nullable=True)
    body: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)

    intake_service: Mapped[IntakeService] = relationship(back_populates="messages")
    sender_admin: Mapped[AdminUser | None] = relationship()
    sender_client: Mapped[Client | None] = relationship()


class CaseDocument(Base):
    """A document a client uploaded for one approved service request. The file itself lives encrypted on disk."""

    __tablename__ = "case_documents"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    intake_service_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("intake_services.id", ondelete="CASCADE"), index=True)
    uploaded_by_client_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("clients.id", ondelete="SET NULL"), nullable=True)
    original_name: Mapped[str] = mapped_column(String(200))
    content_type: Mapped[str] = mapped_column(String(100))
    size_bytes: Mapped[int] = mapped_column(Integer)
    sha256: Mapped[str] = mapped_column(String(64))
    storage_name: Mapped[str] = mapped_column(String(64), unique=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)


class CaseActivity(Base):
    """An auditable profile, request, or approval change associated with a client case."""

    __tablename__ = "case_activity"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    client_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("clients.id", ondelete="CASCADE"), index=True)
    intake_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("intakes.id", ondelete="CASCADE"), nullable=True, index=True)
    intake_service_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("intake_services.id", ondelete="CASCADE"), nullable=True, index=True)
    actor_role: Mapped[str] = mapped_column(String(20))
    actor_admin_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("admin_users.id", ondelete="SET NULL"), nullable=True)
    event_type: Mapped[str] = mapped_column(String(40), index=True)
    summary: Mapped[str] = mapped_column(String(300))
    changes: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)

    client: Mapped[Client] = relationship()
    intake: Mapped[Intake | None] = relationship()
    intake_service: Mapped[IntakeService | None] = relationship()
    actor_admin: Mapped[AdminUser | None] = relationship()


class AdminSession(Base):
    """A revocable, hashed bearer token for an admin browser session."""

    __tablename__ = "admin_sessions"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    admin_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("admin_users.id", ondelete="CASCADE"), index=True)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    admin: Mapped[AdminUser] = relationship(back_populates="sessions")
