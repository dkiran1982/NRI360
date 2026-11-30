import uuid
from datetime import datetime, timezone

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Index, String, Text, Uuid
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
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    intakes: Mapped[list["Intake"]] = relationship(back_populates="client", cascade="all, delete-orphan")


class Intake(Base):
    """One submission of the client profile form."""

    __tablename__ = "intakes"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    client_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("clients.id", ondelete="CASCADE"), index=True)
    status: Mapped[str] = mapped_column(String(20), default="new", index=True)  # new, contacted, qualified, closed
    details: Mapped[dict] = mapped_column(JSON, default=dict)  # EB-1A, admissions and property follow-up answers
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

    intake: Mapped[Intake] = relationship(back_populates="services")
