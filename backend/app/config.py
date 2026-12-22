from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    environment: str = "development"
    database_url: str = "postgresql+asyncpg://nri360:nri360@localhost:5432/nri360"

    # Shared secret: only the Next.js server may call /v1/intake. Empty disables the check (local dev only).
    internal_token: str = ""
    # Optional key for the legacy intake-management API (X-API-Key header).
    admin_api_key: str = ""
    # Salt for hashing client IPs; raw IPs are never stored.
    ip_hash_salt: str = "change-me"
    # Dedicated key for hashing client email verification codes.
    client_auth_secret: str = ""
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_username: str = ""
    smtp_password: str = ""
    smtp_from_email: str = ""
    smtp_from_name: str = "NRI360"
    smtp_use_ssl: bool = False
    # Where "new request" and "new client message" emails go (the owner/admin inbox). Empty disables them.
    admin_notify_email: str = ""
    # Public site address, used for links inside those emails.
    site_url: str = ""
    # Shown to clients in the confirmation email. whatsapp_number is digits with country code, e.g. 12148920160.
    contact_email: str = ""
    whatsapp_number: str = ""
    # Optional notification webhook (Slack, HubSpot workflow, Zapier) called after each new intake.
    intake_webhook_url: str = ""

    # Client documents are stored encrypted on this directory (a Docker volume in production).
    upload_dir: str = "/data/uploads"
    # Optional dedicated key (any long random string). When empty, a key is derived from CLIENT_AUTH_SECRET.
    document_encryption_key: str = ""

    rate_limit_per_window: int = 5
    rate_limit_window_seconds: int = 600

    @property
    def is_production(self) -> bool:
        return self.environment == "production"

    def production_problems(self) -> list[str]:
        """Insecure or missing settings that must stop a production start (empty list = fine)."""
        problems: list[str] = []
        if not self.internal_token or len(self.internal_token) < 16:
            problems.append("INTERNAL_TOKEN must be set (16+ characters); empty disables API authentication")
        if self.ip_hash_salt in ("", "change-me") or len(self.ip_hash_salt) < 16:
            problems.append("IP_HASH_SALT must be set to a random value (16+ characters)")
        if len(self.client_auth_secret) < 32:
            problems.append("CLIENT_AUTH_SECRET must be set (32+ characters)")
        if "nri360:nri360@" in self.database_url:
            problems.append("DATABASE_URL still uses the default development password")
        return problems


@lru_cache
def get_settings() -> Settings:
    return Settings()
