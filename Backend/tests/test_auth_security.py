"""Regression tests against an isolated temporary SQLite database.

Run from backend: python -m unittest discover -s tests -v
The existing development database and .env file are never modified.
"""
import os
import secrets
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

# Do not accidentally reuse an engine that was initialized by another test.
if "app.database" in sys.modules:
    raise RuntimeError("Run these tests in a fresh Python process.")

_temp_dir = tempfile.TemporaryDirectory(prefix="eduadapt-auth-tests-")
_db_path = (Path(_temp_dir.name) / "security-tests.db").resolve()
os.environ.update({
    "DATABASE_URL": f"sqlite:///{_db_path.as_posix()}",
    "OTP_SECRET": secrets.token_urlsafe(32),
    "SMTP_HOST": "127.0.0.1",
    "SMTP_PORT": "1025",
    "SMTP_FROM": "noreply@example.com",
    "SMTP_SECURITY": "none",
    "SMTP_USERNAME": "",
    "SMTP_PASSWORD": "",
    "SMTP_TIMEOUT_SECONDS": "10",
    "SESSION_COOKIE_SECURE": "false",
    "AUTH_LOGIN_EMAIL_LIMIT": "3",
    "AUTH_LOGIN_IP_LIMIT": "5",
    "AUTH_LOGIN_WINDOW_SECONDS": "900",
    "AUTH_OTP_SEND_IP_LIMIT": "3",
    "AUTH_OTP_VERIFY_IP_LIMIT": "20",
    "AUTH_OTP_IP_WINDOW_SECONDS": "1800",
    "AUTH_CLEANUP_INTERVAL_SECONDS": "900",
    "AUTH_ALLOWED_ORIGINS": '["http://localhost:5173","http://localhost:8000"]',
})

from fastapi.testclient import TestClient
from sqlalchemy import select
from app.config import settings
from app.database import SessionLocal, engine
from app.main import app
from app.models import Base, User
from app.models.otp import EmailOTP, PasswordResetOTP
from app.models.rate_limit import AuthRateLimit
from app.models.session import UserSession
from app.utils.maintenance import cleanup_expired
from app.utils.otp import RATE_WINDOW
from app.utils.security import hash_password

if engine.url.get_backend_name() != "sqlite" or Path(engine.url.database).resolve() != _db_path:
    raise RuntimeError("Refusing to test against a non-temporary database.")


PASSWORD = "Local-Test-Password-2026"
NEW_PASSWORD = "New-Local-Test-Password-2026"


def tearDownModule():
    engine.dispose()
    _temp_dir.cleanup()


class AuthSecurityTests(unittest.TestCase):
    def setUp(self):
        # Safe: engine identity was checked against a dedicated temporary path above.
        Base.metadata.drop_all(engine)
        Base.metadata.create_all(engine)
        self.client = TestClient(app, base_url="http://localhost:8000")
        self.addCleanup(self.client.close)
        # Keep fixed-window tests deterministic, even near a real window boundary.
        clock = patch("app.utils.rate_limit._now", return_value=1_800_000_100)
        clock.start()
        self.addCleanup(clock.stop)

    def seed_user(self, email="rate-test@example.com"):
        with SessionLocal() as db:
            user = User(full_name="Local Test Student", email=email,
                        password_hash=hash_password(PASSWORD), role="student",
                        is_active=True, is_email_verified=True)
            db.add(user)
            db.commit()
            db.refresh(user)
            return user.id

    def login(self, email, password=PASSWORD, **kwargs):
        return self.client.post("/api/auth/login", json={"email": email, "password": password}, **kwargs)

    def test_login_email_limit_and_retry_after(self):
        email = "rate-test@example.com"
        self.seed_user(email)
        for _ in range(settings.AUTH_LOGIN_EMAIL_LIMIT):
            self.assertEqual(self.login(email, "DefinitelyWrongPassword").status_code, 401)
        blocked = self.login(email)
        self.assertEqual(blocked.status_code, 429)
        self.assertGreater(int(blocked.headers["Retry-After"]), 0)
        self.assertEqual(blocked.headers["Cache-Control"], "no-store")
        # A different email remains below its own rate limit.
        self.assertEqual(self.login("different@example.com").status_code, 401)

    def test_login_ip_limit_across_email_addresses(self):
        for i in range(settings.AUTH_LOGIN_IP_LIMIT):
            self.assertEqual(self.login(f"test{i}@example.com").status_code, 401)
        self.assertEqual(self.login("another@example.com").status_code, 429)

    def test_otp_ip_limit(self):
        with patch("app.routes.auth.send_otp_email") as mail:
            for i in range(settings.AUTH_OTP_SEND_IP_LIMIT):
                response = self.client.post("/api/auth/request-otp", json={"email": f"otp{i}@example.com"})
                self.assertEqual(response.status_code, 200, response.text)
            blocked = self.client.post("/api/auth/request-otp", json={"email": "other@example.com"})
            self.assertEqual(blocked.status_code, 429)
            self.assertEqual(mail.call_count, settings.AUTH_OTP_SEND_IP_LIMIT)

    def test_origin_rejection_and_validation_redaction(self):
        denied = self.login("rate-test@example.com", headers={"Origin": "https://untrusted.example"})
        self.assertEqual(denied.status_code, 403)
        self.seed_user()
        self.assertEqual(self.login("rate-test@example.com", headers={"Origin": "http://localhost:5173"}).status_code, 200)
        invalid = self.client.post("/api/auth/login", json={"email": "rate-test@example.com", "password": "X" * 129})
        self.assertEqual(invalid.status_code, 422)
        self.assertNotIn("X" * 129, invalid.text)
        self.assertTrue(all("input" not in err for err in invalid.json()["detail"]))

    def test_registration_reset_profile_and_old_session_revocation(self):
        email = "verified-student@example.com"
        self.assertEqual(self.client.get("/api/profile/me").status_code, 401)
        with patch("app.routes.auth.send_otp_email") as mail:
            sent = self.client.post("/api/auth/request-otp", json={"email": email})
            self.assertEqual(sent.status_code, 200, sent.text)
            code = mail.call_args.args[1]
            registration = {"full_name": "Test Student", "email": email, "password": PASSWORD,
                            "challenge_id": sent.json()["challenge_id"], "otp": code}
            wrong = dict(registration, otp="000000" if code != "000000" else "111111")
            self.assertEqual(self.client.post("/api/auth/register", json=wrong).status_code, 400)
            created = self.client.post("/api/auth/register", json=registration)
            self.assertEqual(created.status_code, 201, created.text)
            self.assertEqual(self.client.post("/api/auth/register", json=registration).status_code, 400)
            user_id = created.json()["id"]
            self.assertEqual(self.login(email).status_code, 200)
            self.assertEqual(self.client.patch("/api/profile/me", json={"display_name": "Changed"},
                                                headers={"X-Expected-User-Id": str(user_id+1)}).status_code, 409)
            self.assertEqual(self.client.patch("/api/profile/me", json={"display_name": "Changed"},
                                                headers={"X-Expected-User-Id": str(user_id)}).status_code, 200)
            self.assertEqual(self.client.get("/api/profile/me").json()["display_name"], "Changed")

            reset = self.client.post("/api/auth/request-password-reset", json={"email": email})
            self.assertEqual(reset.status_code, 200, reset.text)
            self.assertEqual(mail.call_args.kwargs.get("purpose"), "reset")
            reset_body = {"email": email, "challenge_id": reset.json()["challenge_id"],
                          "otp": mail.call_args.args[1], "new_password": NEW_PASSWORD}
            changed = self.client.post("/api/auth/reset-password", json=reset_body)
            self.assertEqual(changed.status_code, 200, changed.text)
            self.assertEqual(self.client.post("/api/auth/reset-password", json=reset_body).status_code, 400)
            self.assertEqual(self.client.get("/api/auth/me").status_code, 401)
            self.assertEqual(self.login(email).status_code, 401)
            self.assertEqual(self.login(email, NEW_PASSWORD).status_code, 200)
            self.assertEqual(self.client.post("/api/auth/logout").status_code, 200)
            self.assertEqual(self.client.get("/api/auth/me").status_code, 401)

    def test_cleanup_preserves_active_sessions_and_otp_throttle_history(self):
        now = 1_800_000_000
        uid = self.seed_user()
        with SessionLocal() as db:
            db.add_all([
                UserSession(token_hash="a"*64, user_id=uid, expires_at=now-1),
                UserSession(token_hash="b"*64, user_id=uid, expires_at=now+300),
                AuthRateLimit(bucket_key="c"*64, window_started_at=now-900, scope="login-ip", request_count=2, expires_at=now),
                AuthRateLimit(bucket_key="d"*64, window_started_at=now, scope="login-ip", request_count=1, expires_at=now+900),
            ])
            for model in (EmailOTP, PasswordResetOTP):
                db.add_all([
                    model(email="old@example.com", challenge_id="a"*43, otp_hash="a"*64,
                          sent_at=now-400, expires_at=now-100, window_started_at=now-RATE_WINDOW-1,
                          attempts=2, send_count=2),
                    model(email="recent@example.com", challenge_id="b"*43, otp_hash="b"*64,
                          sent_at=now-350, expires_at=now-50, window_started_at=now-600,
                          attempts=2, send_count=2),
                    model(email="active@example.com", challenge_id="c"*43, otp_hash="c"*64,
                          sent_at=now-20, expires_at=now+280, window_started_at=now-20,
                          attempts=0, send_count=1),
                ])
            db.commit()
        result = cleanup_expired(now)
        self.assertEqual(result, {"sessions": 1, "email_otps": 1, "password_reset_otps": 1, "rate_limits": 1})
        with SessionLocal() as db:
            self.assertIsNotNone(db.get(UserSession, "b"*64))
            self.assertIsNone(db.get(UserSession, "a"*64))
            for model in (EmailOTP, PasswordResetOTP):
                self.assertIsNone(db.get(model, "old@example.com"))
                self.assertIsNotNone(db.get(model, "recent@example.com"))
                self.assertIsNotNone(db.get(model, "active@example.com"))
            self.assertIsNotNone(db.get(User, uid))
            self.assertEqual(len(db.scalars(select(AuthRateLimit)).all()), 1)


if __name__ == "__main__":
    unittest.main()
