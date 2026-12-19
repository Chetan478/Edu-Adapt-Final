from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str
    OTP_SECRET: SecretStr
    SMTP_HOST: str = "127.0.0.1"
    SMTP_PORT: int = 1025
    SMTP_FROM: str = "noreply@example.com"
    SESSION_COOKIE_SECURE: bool = True

    AUTH_LOGIN_EMAIL_LIMIT: int = Field(default=5, ge=1)
    AUTH_LOGIN_IP_LIMIT: int = Field(default=30, ge=1)
    AUTH_LOGIN_WINDOW_SECONDS: int = Field(default=900, ge=1)
    AUTH_OTP_SEND_IP_LIMIT: int = Field(default=20, ge=1)
    AUTH_OTP_VERIFY_IP_LIMIT: int = Field(default=60, ge=1)
    AUTH_OTP_IP_WINDOW_SECONDS: int = Field(default=1800, ge=1)
    AUTH_CLEANUP_INTERVAL_SECONDS: int = Field(default=900, ge=60)
    AUTH_ALLOWED_ORIGINS: list[str] = Field(default_factory=lambda: [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ])

    @field_validator("OTP_SECRET")
    @classmethod
    def require_local_secret(cls, secret: SecretStr) -> SecretStr:
        value = secret.get_secret_value()
        if len(value) < 32 or value.startswith("REPLACE_WITH_"):
            raise ValueError("Generate your own OTP secret with at least 32 characters.")
        return secret

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        hide_input_in_errors=True,
    )


settings = Settings()
