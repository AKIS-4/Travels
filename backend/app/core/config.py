from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Voya API"
    environment: str = "development"
    debug: bool = True
    database_url: str = (
        "postgresql+psycopg://voya:voya_dev_password@localhost:5433/voya"
    )
    cors_origins: str = "http://localhost:3000"

    jwt_secret: str = "dev-only-change-me-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expire_days: int = 7

    google_maps_api_key: str = ""
    # Web OAuth client ID (GIS / Google Sign-In). Same value as NEXT_PUBLIC_GOOGLE_CLIENT_ID.
    google_client_id: str = ""
    # Used when Google says tolls exist but price is unknown, or API omits tolls
    hire_toll_fallback_inr: float = 150.0
    hire_toll_fallback_per_km_inr: float = 2.5

    # Staff lead alerts via Meta WhatsApp Cloud API. Leave empty to skip notify.
    whatsapp_token: str = ""
    whatsapp_phone_number_id: str = ""
    # Digits only with country code. Comma-separated for multiple desk phones.
    whatsapp_staff_number: str = ""
    whatsapp_api_version: str = "v21.0"
    # Approved utility templates. Variable counts must match the Meta body.
    whatsapp_template_ticket: str = ""
    whatsapp_template_hire: str = ""
    whatsapp_template_forex: str = ""
    whatsapp_template_tour: str = ""
    # Group bus has no approved template of its own. Empty falls back to
    # WHATSAPP_TEMPLATE_HIRE and that template's nine body variables.
    whatsapp_template_group: str = ""
    whatsapp_template_lang: str = "en"

    # Vehicle due-date emails (Resend). Empty API key skips sending.
    resend_api_key: str = ""
    email_from: str = ""
    email_alert_to: str = ""
    alert_cron_secret: str = ""

    @property
    def email_alert_recipients(self) -> list[str]:
        return [item.strip() for item in self.email_alert_to.split(",") if item.strip()]

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
