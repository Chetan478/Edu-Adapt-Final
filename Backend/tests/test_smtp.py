"""SMTP configuration and transport tests; never contact a real mail server."""

import smtplib
import ssl
import unittest
from unittest.mock import patch

from pydantic import ValidationError

from app.config import Settings
from app.utils.email import send_otp_email


def settings_for(**overrides):
    values = {
        "DATABASE_URL": "sqlite://",
        "OTP_SECRET": "test-only-secret-do-not-use-123456789",
        "SMTP_HOST": "127.0.0.1",
        "SMTP_PORT": 1025,
        "SMTP_FROM": "noreply@example.com",
        "SMTP_SECURITY": "none",
        "SMTP_USERNAME": "",
        "SMTP_PASSWORD": "",
        "SMTP_TIMEOUT_SECONDS": 10,
    }
    values.update(overrides)
    return Settings(_env_file=None, **values)


def gmail_settings(**overrides):
    values = {
        "SMTP_HOST": "smtp.gmail.com",
        "SMTP_PORT": 587,
        "SMTP_FROM": "project@example.com",
        "SMTP_SECURITY": "starttls",
        "SMTP_USERNAME": "project@example.com",
        "SMTP_PASSWORD": "test-only-not-a-real-password",
    }
    values.update(overrides)
    return settings_for(**values)


class SMTPTests(unittest.TestCase):
    def test_mailpit_uses_no_tls_or_login(self):
        with patch("app.utils.email.settings", settings_for()), \
                patch("app.utils.email.smtplib.SMTP") as smtp, \
                patch("app.utils.email.smtplib.SMTP_SSL") as smtp_ssl:
            server = smtp.return_value.__enter__.return_value
            send_otp_email("recipient@example.com", "123456")
            smtp.assert_called_once_with("127.0.0.1", 1025, timeout=10)
            smtp_ssl.assert_not_called()
            server.login.assert_not_called()
            server.starttls.assert_not_called()
            message = server.send_message.call_args.args[0]
            self.assertEqual(message["To"], "recipient@example.com")
            self.assertEqual(message["Subject"], "EduAdapt AI - Email Verification")
            self.assertIn("123456", message.get_content())

    def test_starttls_before_login_and_send(self):
        cfg = gmail_settings()
        with patch("app.utils.email.settings", cfg), \
                patch("app.utils.email.smtplib.SMTP") as smtp:
            server = smtp.return_value.__enter__.return_value
            send_otp_email("recipient@example.com", "654321", purpose="reset")
            smtp.assert_called_once_with("smtp.gmail.com", 587, timeout=10)
            self.assertEqual([c[0] for c in server.method_calls],
                             ["ehlo", "starttls", "ehlo", "login", "send_message"])
            context = server.starttls.call_args.kwargs["context"]
            self.assertTrue(context.check_hostname)
            self.assertEqual(context.verify_mode, ssl.CERT_REQUIRED)
            server.login.assert_called_once_with(
                "project@example.com", "test-only-not-a-real-password"
            )
            message = server.send_message.call_args.args[0]
            self.assertEqual(message["Subject"], "EduAdapt AI - Password Reset")
            self.assertIn("654321", message.get_content())

    def test_ssl_uses_verified_context(self):
        cfg = gmail_settings(SMTP_SECURITY="ssl", SMTP_PORT=465)
        with patch("app.utils.email.settings", cfg), \
                patch("app.utils.email.smtplib.SMTP_SSL") as smtp_ssl, \
                patch("app.utils.email.smtplib.SMTP") as smtp:
            server = smtp_ssl.return_value.__enter__.return_value
            send_otp_email("recipient@example.com", "123456")
            smtp.assert_not_called()
            self.assertEqual(smtp_ssl.call_args.args, ("smtp.gmail.com", 465))
            context = smtp_ssl.call_args.kwargs["context"]
            self.assertTrue(context.check_hostname)
            self.assertEqual(context.verify_mode, ssl.CERT_REQUIRED)
            server.starttls.assert_not_called()
            server.login.assert_called_once()
            server.send_message.assert_called_once()

    def test_tls_failure_never_falls_back(self):
        with patch("app.utils.email.settings", gmail_settings()), \
                patch("app.utils.email.smtplib.SMTP") as smtp:
            server = smtp.return_value.__enter__.return_value
            server.starttls.side_effect = smtplib.SMTPException("TLS failure")
            with self.assertRaises(smtplib.SMTPException):
                send_otp_email("recipient@example.com", "123456")
            smtp.assert_called_once()
            server.login.assert_not_called()
            server.send_message.assert_not_called()

    def test_invalid_configuration_rejected(self):
        for values in (
            {"SMTP_HOST": "smtp.gmail.com"},
            {"SMTP_USERNAME": "project@example.com", "SMTP_PASSWORD": "secret"},
            {"SMTP_SECURITY": "starttls", "SMTP_USERNAME": "project@example.com"},
            {"SMTP_SECURITY": "invalid"},
        ):
            with self.subTest(values=tuple(values)):
                with self.assertRaises(ValidationError):
                    settings_for(**values)

    def test_password_is_masked(self):
        cfg = gmail_settings()
        self.assertNotIn("test-only-not-a-real-password", repr(cfg))
        self.assertNotIn("test-only-not-a-real-password", cfg.model_dump_json())


if __name__ == "__main__":
    unittest.main()
