import re
import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

# Keep in sync with lib/intake.ts on the website.
SERVICES = {
    "career-orchestration", "admissions", "training-and-job-search", "pr-and-digital-marketing",
    "wealth-management", "financial-advocacy", "financial-management",
    "property-rental", "property-buy", "property-sell", "property-maintenance",
    "immigration-coordination", "visitor-visa", "eb1a-profile-orchestration", "niw-profile-building",
    "research-academic-projects", "ivy-league-pathway",
}
STATUSES = (
    "F-1 / OPT / STEM OPT", "H-1B", "H-4 / H-4 EAD", "L-1", "J-1", "O-1", "B1 / B2",
    "Green card holder", "US citizen", "Living in India", "Other",
)
IntakeStatus = Literal["new", "contacted", "qualified", "closed"]

# SSN, long digit runs (card or account numbers), A-numbers. Never stored.
_SENSITIVE = [re.compile(r"\b\d{3}-\d{2}-\d{4}\b"), re.compile(r"\b(?:\d[ -]?){13,19}\b"), re.compile(r"\bA\d{8,9}\b", re.I)]


def looks_sensitive(text: str) -> bool:
    return any(p.search(text) for p in _SENSITIVE)


class IntakeIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="ignore")

    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(max_length=40)
    contactPref: Literal["WhatsApp", "Phone call", "Email"] = "WhatsApp"
    city: str = Field(default="", max_length=120)
    status: Literal[STATUSES] = "Other"  # type: ignore[valid-type]
    services: list[str] = Field(min_length=1, max_length=20)
    eb1aField: str = Field(default="", max_length=120)
    eb1aDegree: str = Field(default="", max_length=40)
    niwField: str = Field(default="", max_length=120)
    niwStage: str = Field(default="", max_length=40)
    resArea: str = Field(default="", max_length=120)
    resLevel: str = Field(default="", max_length=40)
    ivyLevel: str = Field(default="", max_length=40)
    ivyFocus: str = Field(default="", max_length=120)
    admLevel: str = Field(default="", max_length=40)
    admIntake: str = Field(default="", max_length=40)
    admField: str = Field(default="", max_length=120)
    propCity: str = Field(default="", max_length=120)
    propType: str = Field(default="", max_length=60)
    urgency: str = Field(default="", max_length=60)
    source: str = Field(default="", max_length=60)
    plan: str = Field(default="", max_length=40)
    message: str = Field(default="", max_length=3000)
    consentContact: Literal[True]
    consentLegal: Literal[True]
    website: str = Field(default="", max_length=200)  # honeypot

    @field_validator("phone")
    @classmethod
    def phone_digits(cls, v: str) -> str:
        if len(re.sub(r"\D", "", v)) < 7:
            raise ValueError("Enter a phone or WhatsApp number")
        return v

    @field_validator("services")
    @classmethod
    def known_services(cls, v: list[str]) -> list[str]:
        unknown = [s for s in v if s not in SERVICES]
        if unknown:
            raise ValueError("Unknown service selected")
        return list(dict.fromkeys(v))  # de-duplicate, keep order

    def free_text(self) -> str:
        return " ".join([self.message, self.city, self.eb1aField, self.niwField, self.resArea, self.ivyFocus, self.admField, self.propCity])

    def details(self) -> dict[str, str]:
        keys = ["eb1aField", "eb1aDegree", "niwField", "niwStage", "resArea", "resLevel", "ivyLevel", "ivyFocus", "admLevel", "admIntake", "admField", "propCity", "propType"]
        return {k: getattr(self, k) for k in keys if getattr(self, k)}


class IntakeCreated(BaseModel):
    ok: bool = True
    id: uuid.UUID | None = None


class ClientOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    name: str
    email: str
    phone: str
    contact_pref: str
    city: str
    visa_status: str


class IntakeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    status: str
    services: list[str]
    details: dict
    urgency: str
    source: str
    plan: str
    message: str
    created_at: datetime
    client: ClientOut

    @field_validator("services", mode="before")
    @classmethod
    def flatten(cls, v):
        return [s.service if hasattr(s, "service") else s for s in v]


class ServiceRequestOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    service: str
    approval_status: Literal["pending", "approved", "rejected"]
    workflow_status: IntakeStatus


class ConsultationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    status: str
    services: list[ServiceRequestOut]
    details: dict
    urgency: str
    source: str
    plan: str
    message: str
    created_at: datetime
    client: ClientOut


class IntakeStatusIn(BaseModel):
    status: IntakeStatus


class ServiceDecisionIn(BaseModel):
    approval_status: Literal["approved", "rejected"]
    reason: str = Field(default="", max_length=1000)


class ServiceWorkflowStatusIn(BaseModel):
    status: IntakeStatus


class ClientProfilePatch(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    name: str | None = Field(default=None, min_length=2, max_length=120)
    email: EmailStr | None = Field(default=None, max_length=200)
    phone: str | None = Field(default=None, min_length=7, max_length=40)
    contact_pref: Literal["WhatsApp", "Phone call", "Email"] | None = None
    city: str | None = Field(default=None, max_length=120)
    visa_status: Literal[STATUSES] | None = None  # type: ignore[valid-type]

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str | None):
        if value is not None and len(re.sub(r"\D", "", value)) < 7:
            raise ValueError("Enter a phone or WhatsApp number")
        return value

    @model_validator(mode="after")
    def reject_null_values(self):
        if not self.model_fields_set or any(
            getattr(self, field) is None for field in self.model_fields_set
        ):
            raise ValueError("Provide at least one non-null profile field")
        return self


class ConsultationRequestPatch(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    details: dict[str, str] | None = None
    urgency: str | None = Field(default=None, max_length=60)
    source: str | None = Field(default=None, max_length=60)
    plan: str | None = Field(default=None, max_length=40)
    message: str | None = Field(default=None, max_length=3000)

    @model_validator(mode="after")
    def reject_null_values(self):
        if not self.model_fields_set or any(
            getattr(self, field) is None for field in self.model_fields_set
        ):
            raise ValueError("Provide at least one non-null request field")
        return self

    @field_validator("details")
    @classmethod
    def validate_details(cls, value: dict[str, str] | None):
        if value is not None:
            allowed = {
                "eb1aField", "eb1aDegree", "niwField", "niwStage", "resArea", "resLevel", "ivyLevel", "ivyFocus", "admLevel", "admIntake", "admField",
                "propCity", "propType",
            }
            if set(value) - allowed or any(len(item) > 120 for item in value.values()):
                raise ValueError("Request details contain an unsupported field or value")
        return value


class ConsultationUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    profile: ClientProfilePatch | None = None
    request: ConsultationRequestPatch | None = None

    @model_validator(mode="after")
    def require_changes(self):
        if self.profile is None and self.request is None:
            raise ValueError("Provide profile or request changes")
        return self


class CaseMessageIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    body: str = Field(min_length=1, max_length=5000)


class CaseMessageOut(BaseModel):
    id: uuid.UUID
    sender_role: str
    sender_name: str
    body: str
    created_at: datetime


class CaseDocumentOut(BaseModel):
    id: uuid.UUID
    original_name: str
    content_type: str
    size_bytes: int
    created_at: datetime


class CaseActivityOut(BaseModel):
    id: uuid.UUID
    actor_role: str
    actor_name: str
    event_type: str
    summary: str
    changes: dict
    created_at: datetime


class ClientPortalOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    name: str
    email: str
    phone: str
    contact_pref: str
    city: str
    visa_status: str
    has_password: bool = False


class ClientSubmissionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    status: IntakeStatus
    services: list[ServiceRequestOut]
    details: dict[str, str]
    urgency: str
    plan: str
    message: str
    created_at: datetime
