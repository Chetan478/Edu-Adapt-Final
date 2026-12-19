from sqlalchemy import String, Integer, BigInteger
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base
from sqlalchemy import String, Integer, BigInteger, ForeignKey

class EmailOTP(Base):
    __tablename__ = "email_otps"

    email: Mapped[str] = mapped_column(
        String(254), primary_key=True
    )

    challenge_id: Mapped[str] = mapped_column(
        String(64), unique=True
    )

    otp_hash: Mapped[str] = mapped_column(String(64))

    expires_at: Mapped[int] = mapped_column(BigInteger)

    sent_at: Mapped[int] = mapped_column(BigInteger)

    attempts: Mapped[int] = mapped_column(
        Integer, default=0
    )

    send_count: Mapped[int] = mapped_column(
        Integer, default=1
    )

    window_started_at: Mapped[int] = mapped_column(BigInteger)

    used_at: Mapped[int | None] = mapped_column(
        BigInteger, nullable=True
    )

class PasswordResetOTP(Base):
    __tablename__ = "password_reset_otps"

    email: Mapped[str] = mapped_column(
        String(254), primary_key=True
    )

    user_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=True
    )

    challenge_id: Mapped[str] = mapped_column(
        String(64), unique=True
    )

    otp_hash: Mapped[str] = mapped_column(String(64))

    expires_at: Mapped[int] = mapped_column(BigInteger)
    sent_at: Mapped[int] = mapped_column(BigInteger)

    attempts: Mapped[int] = mapped_column(Integer, default=0)

    send_count: Mapped[int] = mapped_column(Integer, default=1)

    window_started_at: Mapped[int] = mapped_column(BigInteger)

    used_at: Mapped[int | None] = mapped_column(
        BigInteger, nullable=True
    )