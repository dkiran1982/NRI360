import re
import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

# Keep in sync with lib/intake.ts on the website.
SERVICES = {
    "career-orchestration", "admissions", "training-and-job-search", "pr-and-digital-marketing",
    "wealth-management", "financial-advocacy", "financial-management",
    "property-rental", "property-buy", "property-sell", "property-maintenance",
    "immigration-coordination", "visitor-visa", "eb1a-profile-orchestration",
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
        return " ".join([self.message, self.city, self.eb1aField, self.admField, self.propCity])

    def details(self) -> dict[str, str]:
        keys = ["eb1aField", "eb1aDegree", "admLevel", "admIntake", "admField", "propCity", "propType"]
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


class IntakeStatusIn(BaseModel):
    status: IntakeStatus
