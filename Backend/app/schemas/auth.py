from pydantic import (
    BaseModel, EmailStr, Field, ConfigDict,
    SecretStr, field_validator
)


class UserRegister(BaseModel):
    full_name: str = Field(min_length=1, max_length=150)
    email: EmailStr = Field(max_length=254)
    password: SecretStr = Field(min_length=15, max_length=128)
    challenge_id: str = Field(min_length=43, max_length=64)
    otp: str = Field(pattern=r"^[0-9]{6}$")

    @field_validator("full_name", mode="before")
    @classmethod
    def clean_name(cls, value):
        return value.strip() if isinstance(value, str) else value


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: str
    is_email_verified: bool
    model_config = ConfigDict(from_attributes=True)

class OTPRequest(BaseModel):
    email: EmailStr = Field(max_length=254)

class UserLogin(BaseModel):
    email: EmailStr = Field(max_length=254)
    password: SecretStr = Field(min_length=1, max_length=128)
    remember_me: bool = False

class PasswordReset(BaseModel):
    email: EmailStr = Field(max_length=254)

    challenge_id: str = Field(
        min_length=43, max_length=64
    )

    otp: str = Field(pattern=r"^[0-9]{6}$")

    new_password: SecretStr = Field(
        min_length=15, max_length=128
    )
