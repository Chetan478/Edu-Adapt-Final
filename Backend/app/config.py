from typing import Literal

from pydantic import Field, SecretStr, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str
    OTP_SECRET: SecretStr
    SMTP_HOST: str = "127.0.0.1"
    SMTP_PORT: int = Field(default=1025, ge=1, le=65535)
    SMTP_FROM: str = "noreply@example.com"
    SMTP_SECURITY: Literal["none", "starttls", "ssl"] = "none"
    SMTP_USERNAME: str = ""
    SMTP_PASSWORD: SecretStr = SecretStr("")
    SMTP_TIMEOUT_SECONDS: float = Field(default=10, gt=0, le=60)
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

    GROQ_API_KEY: SecretStr = SecretStr("")
    GROQ_MODEL: str = "openai/gpt-oss-120b"
    AI_TUTOR_RATE_LIMIT: int = Field(default=30, ge=1)
    AI_TUTOR_RATE_WINDOW_SECONDS: int = Field(default=60, ge=1)

    UPLOAD_STORAGE_DIR: str = "storage/uploads"
    MAX_UPLOAD_SIZE_MB: int = Field(default=25, ge=1, le=200)

    @field_validator("OTP_SECRET")
    @classmethod
    def require_local_secret(cls, secret: SecretStr) -> SecretStr:
        value = secret.get_secret_value()
        if len(value) < 32 or value.startswith("REPLACE_WITH_"):
            raise ValueError("Generate your own OTP secret with at least 32 characters.")
        return secret

    @model_validator(mode="after")
    def validate_smtp(self):
        # Mailpit's unencrypted mode is allowed only on the local machine.
        username_present = bool(self.SMTP_USERNAME.strip())
        password_present = bool(self.SMTP_PASSWORD.get_secret_value().strip())
        if self.SMTP_SECURITY == "none":
            if self.SMTP_HOST.lower() not in {"localhost", "127.0.0.1", "::1"}:
                raise ValueError("Unencrypted SMTP is allowed only on loopback.")
            if username_present or password_present:
                raise ValueError("Never configure SMTP credentials without TLS.")
        elif not (username_present and password_present):
            raise ValueError("Encrypted SMTP requires both username and password.")
        return self

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        hide_input_in_errors=True,
    )


settings = Settings()
