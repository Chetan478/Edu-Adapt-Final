
import logging
import time
import hmac
import smtplib
import secrets
import hashlib

from fastapi import Request, Response
from sqlalchemy import delete
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, update
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from fastapi import BackgroundTasks

from app.database import get_db
from app.models.user import User
from app.models.otp import EmailOTP
from app.models.otp import PasswordResetOTP
from app.schemas.auth import PasswordReset
from app.schemas.auth import (
    OTPRequest, UserRegister, UserResponse
)
from app.utils.security import hash_password
from app.utils.email import send_otp_email
from app.utils.otp import (
    generate_otp,
    generate_challenge,
    hash_otp,
    OTP_EXPIRY,
    RESEND_COOLDOWN,
    MAX_ATTEMPTS,
    MAX_SENDS,
    RATE_WINDOW
)
from app.config import settings
from app.models.session import UserSession
from app.schemas.auth import UserLogin
from app.utils.security import verify_password
from app.utils.rate_limit import enforce_login_limits, enforce_otp_ip_limit

router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


@router.post("/request-otp")
def request_otp(data: OTPRequest, request: Request, db: Session = Depends(get_db)):
    enforce_otp_ip_limit(db, request)
    email = str(data.email).lower()
    now = int(time.time())

    existing_user = db.scalar(
        select(User).where(User.email == email)
    )

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Unable to register with this email"
        )

    record = db.get(EmailOTP, email)

    attempts = 0
    send_count = 1
    window_started_at = now

    if record:
        if now - record.sent_at < RESEND_COOLDOWN:
            raise HTTPException(
                status_code=429,
                detail="Please wait before requesting another OTP"
            )

        if now - record.window_started_at < RATE_WINDOW:
            if (
                record.send_count >= MAX_SENDS
                or record.attempts >= MAX_ATTEMPTS
            ):
                raise HTTPException(
                    status_code=429,
                    detail="Too many attempts. Try again later."
                )

            attempts = record.attempts
            send_count = record.send_count + 1
            window_started_at = record.window_started_at

    otp = generate_otp()
    challenge_id = generate_challenge()

    values = {
        "challenge_id": challenge_id,
        "otp_hash": hash_otp(email, challenge_id, otp),
        "expires_at": now + OTP_EXPIRY,
        "sent_at": now,
        "attempts": attempts,
        "send_count": send_count,
        "window_started_at": window_started_at,
        "used_at": None
    }

    if record:
        result = db.execute(
            update(EmailOTP)
            .where(
                EmailOTP.email == email,
                EmailOTP.challenge_id == record.challenge_id,
                EmailOTP.attempts == record.attempts,
                EmailOTP.used_at.is_(None)
            )
            .values(**values)
        )

        if result.rowcount != 1:
            db.rollback()
            raise HTTPException(409, "Please retry")
    else:
        db.add(EmailOTP(email=email, **values))

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(429, "Please retry later")

    try:
        send_otp_email(email, otp)
    except (smtplib.SMTPException, OSError):
        raise HTTPException(
            status_code=503,
            detail="Email delivery unavailable. Try again later."
        )

    return {
        "message": "Verification code sent",
        "challenge_id": challenge_id,
        "expires_in": OTP_EXPIRY,
        "resend_after": RESEND_COOLDOWN
    }


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=201
)
def register(data: UserRegister, request: Request, db: Session = Depends(get_db)):
    enforce_otp_ip_limit(db, request, verification=True)
    email = str(data.email).lower()
    now = int(time.time())

    record = db.get(EmailOTP, email)

    if (
        not record
        or record.challenge_id != data.challenge_id
        or record.used_at is not None
        or record.expires_at <= now
    ):
        raise HTTPException(400, "Invalid or expired OTP")

    if record.attempts >= MAX_ATTEMPTS:
        raise HTTPException(429, "Too many attempts")

    submitted_hash = hash_otp(
        email, data.challenge_id, data.otp
    )

    conditions = (
        EmailOTP.email == email,
        EmailOTP.challenge_id == data.challenge_id,
        EmailOTP.used_at.is_(None),
        EmailOTP.expires_at > now,
        EmailOTP.attempts < MAX_ATTEMPTS
    )

    if not hmac.compare_digest(record.otp_hash, submitted_hash):
        db.execute(
            update(EmailOTP)
            .where(*conditions)
            .values(attempts=EmailOTP.attempts + 1)
        )
        db.commit()

        raise HTTPException(400, "Incorrect verification code")

    existing_user = db.scalar(
        select(User).where(User.email == email)
    )

    if existing_user:
        raise HTTPException(409, "Unable to register with this email")

    new_user = User(
        full_name=data.full_name,
        email=email,
        password_hash=hash_password(
            data.password.get_secret_value()
        ),
        role="student",
        is_email_verified=True
    )

    # Consume the OTP and create the account
    # within the same database transaction.
    current_time = int(time.time())

    result = db.execute(
        update(EmailOTP)
        .where(
            *conditions,
            EmailOTP.expires_at > current_time
        )
        .values(used_at=current_time)
    )

    if result.rowcount != 1:
        db.rollback()
        raise HTTPException(400, "Invalid or expired OTP")

    db.add(new_user)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Unable to register")

    db.refresh(new_user)

    return new_user



COOKIE_NAME = "eduadapt_session"
DUMMY_HASH = hash_password(secrets.token_urlsafe(32))


def digest_token(token: str):
    return hashlib.sha256(token.encode()).hexdigest()


@router.post("/login", response_model=UserResponse)
def login(
    data: UserLogin,
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):
    email = str(data.email).lower()
    enforce_login_limits(db, request, email)

    user = db.scalar(
        select(User).where(User.email == email)
    )

    valid = verify_password(
        data.password.get_secret_value(),
        user.password_hash if user else DUMMY_HASH
    )

    if not user or not valid or not user.is_active:
        raise HTTPException(401, "Invalid email or password")

    if not user.is_email_verified:
        raise HTTPException(403, "Email verification required")

    expected_hash = user.password_hash

    result = db.execute(
        update(User)
        .where(
            User.id == user.id,
            User.password_hash == expected_hash,
            User.is_active.is_(True),
            User.is_email_verified.is_(True)
        )
        .values(password_hash=expected_hash)
    )

    if result.rowcount != 1:
        db.rollback()
        raise HTTPException(401, "Invalid email or password")

    old_token = request.cookies.get(COOKIE_NAME)

    if old_token:
        db.execute(
            delete(UserSession).where(
                UserSession.token_hash == digest_token(old_token)
            )
        )

    token = secrets.token_urlsafe(32)

    duration = (
        7 * 24 * 60 * 60
        if data.remember_me
        else 12 * 60 * 60
    )

    session = UserSession(
        token_hash=digest_token(token),
        user_id=user.id,
        expires_at=int(time.time()) + duration
    )

    db.add(session)
    db.commit()

    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        secure=settings.SESSION_COOKIE_SECURE,
        samesite="strict",
        max_age=duration if data.remember_me else None,
        path="/"
    )

    response.headers["Cache-Control"] = "no-store"

    return user



def get_current_user(
    request: Request,
    db: Session = Depends(get_db)
):
    token = request.cookies.get(COOKIE_NAME)

    if not token:
        raise HTTPException(401, "Not authenticated")

    user = db.scalar(
        select(User)
        .join(UserSession, UserSession.user_id == User.id)
        .where(
            UserSession.token_hash == digest_token(token),
            UserSession.expires_at > int(time.time()),
            User.is_active.is_(True),
            User.is_email_verified.is_(True)
        )
    )

    if not user:
        raise HTTPException(401, "Invalid or expired session")

    return user


@router.get("/me", response_model=UserResponse)
def get_me(
    response: Response,
    user: User = Depends(get_current_user)
):
    response.headers["Cache-Control"] = "no-store"
    return user


@router.post("/logout")
def logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):
    token = request.cookies.get(COOKIE_NAME)

    if token:
        db.execute(
            delete(UserSession).where(
                UserSession.token_hash == digest_token(token)
            )
        )
        db.commit()

    response.delete_cookie(
        key=COOKIE_NAME,
        path="/",
        httponly=True,
        secure=settings.SESSION_COOKIE_SECURE,
        samesite="strict"
    )

    return {"message": "Logged out successfully"}

def deliver_reset_code(email, otp, eligible):
    if not eligible:
        return

    try:
        send_otp_email(email, otp, purpose="reset")
    except (smtplib.SMTPException, OSError):
        logging.getLogger(__name__).warning(
            "Password reset email delivery failed"
        )


@router.post("/request-password-reset")
def request_password_reset(
    data: OTPRequest,
    background_tasks: BackgroundTasks,
    request: Request,
    db: Session = Depends(get_db)
):
    enforce_otp_ip_limit(db, request)
    email = str(data.email).lower()
    now = int(time.time())

    user = db.scalar(
        select(User).where(
            User.email == email,
            User.is_active.is_(True),
            User.is_email_verified.is_(True)
        )
    )

    user_id = user.id if user else None

    record = db.get(PasswordResetOTP, email)

    attempts = 0
    send_count = 1
    window_started_at = now

    if record:
        if now - record.sent_at < RESEND_COOLDOWN:
            raise HTTPException(
                429, "Please wait before requesting another OTP"
            )

        if now - record.window_started_at < RATE_WINDOW:
            if (
                record.send_count >= MAX_SENDS
                or record.attempts >= MAX_ATTEMPTS
            ):
                raise HTTPException(
                    429, "Too many attempts. Try again later."
                )

            attempts = record.attempts
            send_count = record.send_count + 1
            window_started_at = record.window_started_at

    otp = generate_otp()
    challenge_id = generate_challenge()

    values = {
        "user_id": user_id,
        "challenge_id": challenge_id,
        "otp_hash": hash_otp(
            f"password-reset:{email}", challenge_id, otp
        ),
        "expires_at": now + OTP_EXPIRY,
        "sent_at": now,
        "attempts": attempts,
        "send_count": send_count,
        "window_started_at": window_started_at,
        "used_at": None
    }

    if record:
        result = db.execute(
            update(PasswordResetOTP)
            .where(
                PasswordResetOTP.email == email,
                PasswordResetOTP.challenge_id == record.challenge_id,
                PasswordResetOTP.attempts == record.attempts,
                PasswordResetOTP.used_at == record.used_at
            )
            .values(**values)
        )

        if result.rowcount != 1:
            db.rollback()
            raise HTTPException(409, "Please retry")
    else:
        db.add(PasswordResetOTP(email=email, **values))

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(429, "Please retry later")

    background_tasks.add_task(
        deliver_reset_code, email, otp, user_id is not None
    )

    return {
        "message": "If the account exists, a reset code will be sent",
        "challenge_id": challenge_id,
        "expires_in": OTP_EXPIRY,
        "resend_after": RESEND_COOLDOWN
    }

@router.post("/reset-password")
def reset_password(
    data: PasswordReset,
    request: Request,
    db: Session = Depends(get_db)
):
    enforce_otp_ip_limit(db, request, verification=True)
    email = str(data.email).lower()
    now = int(time.time())

    record = db.get(PasswordResetOTP, email)

    if (
        not record
        or record.challenge_id != data.challenge_id
        or record.used_at is not None
        or record.expires_at <= now
    ):
        raise HTTPException(400, "Invalid or expired OTP")

    if record.attempts >= MAX_ATTEMPTS:
        raise HTTPException(429, "Too many attempts")

    submitted_hash = hash_otp(
        f"password-reset:{email}",
        data.challenge_id,
        data.otp
    )

    conditions = (
        PasswordResetOTP.email == email,
        PasswordResetOTP.challenge_id == data.challenge_id,
        PasswordResetOTP.used_at.is_(None),
        PasswordResetOTP.expires_at > now,
        PasswordResetOTP.attempts < MAX_ATTEMPTS
    )

    if not hmac.compare_digest(record.otp_hash, submitted_hash):
        db.execute(
            update(PasswordResetOTP)
            .where(*conditions)
            .values(attempts=PasswordResetOTP.attempts + 1)
        )

        db.commit()

        raise HTTPException(400, "Incorrect verification code")

    user_id = record.user_id

    if user_id is None:
        raise HTTPException(400, "Invalid or expired OTP")

    new_hash = hash_password(
        data.new_password.get_secret_value()
    )

    current_time = int(time.time())

    result = db.execute(
        update(PasswordResetOTP)
        .where(
            *conditions,
            PasswordResetOTP.expires_at > current_time
        )
        .values(used_at=current_time)
    )

    if result.rowcount != 1:
        db.rollback()
        raise HTTPException(400, "Invalid or expired OTP")

    result = db.execute(
        update(User)
        .where(
            User.id == user_id,
            User.email == email,
            User.is_active.is_(True),
            User.is_email_verified.is_(True)
        )
        .values(password_hash=new_hash)
    )

    if result.rowcount != 1:
        db.rollback()
        raise HTTPException(400, "Invalid or expired OTP")

    # Invalidate all existing sessions
    db.execute(
        delete(UserSession).where(
            UserSession.user_id == user_id
        )
    )

    db.commit()

    return {"message": "Password reset successfully"}
