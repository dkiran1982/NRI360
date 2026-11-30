from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    environment: str = "development"
    database_url: str = "postgresql+asyncpg://nri360:nri360@localhost:5432/nri360"

    # Shared secret: only the Next.js server may call /v1/intake. Empty disables the check (local dev only).
    internal_token: str = ""
    # Key for the admin endpoints (X-API-Key header). Empty disables admin endpoints.
    admin_api_key: str = ""
    # Salt for hashing client IPs; raw IPs are never stored.
    ip_hash_salt: str = "change-me"
    # Optional notification webhook (Slack, HubSpot workflow, Zapier) called after each new intake.
    intake_webhook_url: str = ""

    rate_limit_per_window: int = 5
    rate_limit_window_seconds: int = 600

    @property
    def is_production(self) -> bool:
        return self.environment == "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()
