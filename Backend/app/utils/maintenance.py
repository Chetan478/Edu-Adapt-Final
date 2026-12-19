import asyncio
import logging
import time

from sqlalchemy import delete
from sqlalchemy.exc import SQLAlchemyError

from app.config import settings
from app.database import SessionLocal
from app.models.otp import EmailOTP, PasswordResetOTP
from app.models.rate_limit import AuthRateLimit
from app.models.session import UserSession
from app.utils.otp import RATE_WINDOW, RESEND_COOLDOWN

logger = logging.getLogger(__name__)


def cleanup_expired(now: int | None = None) -> dict[str, int]:
    """Delete only expired data, preserving any still-active throttle history."""
    now = int(time.time()) if now is None else now
    counts = {}
    with SessionLocal() as db:
        try:
            for model in (EmailOTP, PasswordResetOTP):
                counts[model.__tablename__] = db.execute(
                    delete(model).where(
                        model.expires_at <= now,
                        model.window_started_at <= now - RATE_WINDOW,
                        model.sent_at <= now - RESEND_COOLDOWN,
                    )
                ).rowcount

            counts["sessions"] = db.execute(
                delete(UserSession).where(UserSession.expires_at <= now)
            ).rowcount

            counts["rate_limits"] = db.execute(
                delete(AuthRateLimit).where(AuthRateLimit.expires_at <= now)
            ).rowcount
            db.commit()
        except SQLAlchemyError:
            db.rollback()
            raise
    return counts


async def cleanup_loop(stop: asyncio.Event) -> None:
    # One immediate cleanup, then periodically. Keep database I/O off the event loop.
    while not stop.is_set():
        try:
            await asyncio.to_thread(cleanup_expired)
        except SQLAlchemyError:
            # No raw SQL parameters, tokens, or email addresses in this log.
            logger.warning("Authentication cleanup failed; check database migrations and availability.")

        try:
            await asyncio.wait_for(stop.wait(), timeout=settings.AUTH_CLEANUP_INTERVAL_SECONDS)
        except TimeoutError:
            continue


if __name__ == "__main__":
    print("Expired authentication records removed:", cleanup_expired())
