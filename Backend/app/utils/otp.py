import secrets
import hmac
import hashlib

from app.config import settings

OTP_EXPIRY = 300
RESEND_COOLDOWN = 60
MAX_ATTEMPTS = 5
MAX_SENDS = 3
RATE_WINDOW = 1800


def generate_otp():
    return f"{secrets.randbelow(1000000):06d}"


def generate_challenge():
    return secrets.token_urlsafe(32)


def hash_otp(email, challenge_id, otp):
    secret = settings.OTP_SECRET.get_secret_value().encode()

    message = f"{email}:{challenge_id}:{otp}".encode()

    return hmac.new(
        secret,
        message,
        hashlib.sha256
    ).hexdigest()