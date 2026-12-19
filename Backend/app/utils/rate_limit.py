import hashlib
import hmac
import time

from fastapi import HTTPException, Request
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from sqlalchemy.dialects.sqlite import insert as sqlite_insert
from sqlalchemy.dialects.postgresql import insert as postgres_insert

from app.config import settings
from app.models.rate_limit import AuthRateLimit


def _now() -> int:
    return int(time.time())


def _bucket_key(scope: str, value: str) -> str:
    # Separate domain from OTP hashes; the table does not store raw IPs or emails.
    secret = settings.OTP_SECRET.get_secret_value().encode()
    message = f"auth-rate-limit:{scope}:{value}".encode()
    return hmac.new(secret, message, hashlib.sha256).hexdigest()


def _client_ip(request: Request) -> str:
    # Do not trust an arbitrary client-provided X-Forwarded-For header.
    return request.client.host if request.client else "unknown"


def _consume_limits(db: Session, limits: list[tuple[str, str, int]], window: int) -> None:
    """Reserve attempts before expensive authentication work, atomically per bucket."""
    now = _now()
    window_start = (now // window) * window
    expires_at = window_start + window
    table = AuthRateLimit.__table__
    dialect = db.get_bind().dialect.name

    if dialect == "sqlite":
        insert = sqlite_insert
    elif dialect == "postgresql":
        insert = postgres_insert
    else:
        raise HTTPException(503, "Authentication temporarily unavailable")

    try:
        for scope, value, maximum in limits:
            stmt = insert(table).values(
                bucket_key=_bucket_key(scope, value),
                window_started_at=window_start,
                scope=scope,
                request_count=1,
                expires_at=expires_at,
            )
            stmt = stmt.on_conflict_do_update(
                index_elements=[table.c.bucket_key, table.c.window_started_at],
                set_={"request_count": table.c.request_count + 1},
                where=table.c.request_count < maximum,
            )
            result = db.execute(stmt)

            if result.rowcount != 1:
                # Keep earlier reservations (e.g. the IP attempt) even when the
                # email bucket rejects this request. Do not lock out permanently.
                db.commit()
                retry_after = max(1, expires_at - _now())
                raise HTTPException(
                    status_code=429,
                    detail=f"Too many requests. Try again in {retry_after} seconds.",
                    headers={"Retry-After": str(retry_after)},
                )

        # Commit even if the later password or OTP check fails.
        db.commit()
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(503, "Authentication temporarily unavailable") from exc


def enforce_login_limits(db: Session, request: Request, email: str) -> None:
    _consume_limits(
        db,
        [
            ("login-ip", _client_ip(request), settings.AUTH_LOGIN_IP_LIMIT),
            ("login-email", email.lower(), settings.AUTH_LOGIN_EMAIL_LIMIT),
        ],
        settings.AUTH_LOGIN_WINDOW_SECONDS,
    )


def enforce_otp_ip_limit(db: Session, request: Request, *, verification: bool = False) -> None:
    scope = "otp-verify-ip" if verification else "otp-send-ip"
    limit = settings.AUTH_OTP_VERIFY_IP_LIMIT if verification else settings.AUTH_OTP_SEND_IP_LIMIT
    _consume_limits(db, [(scope, _client_ip(request), limit)], settings.AUTH_OTP_IP_WINDOW_SECONDS)
