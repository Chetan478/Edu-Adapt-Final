"""Local Mailpit or authenticated SMTP over verified TLS."""

import smtplib
import ssl
from email.message import EmailMessage

from app.config import settings


def send_otp_email(
    recipient: str,
    otp: str,
    purpose: str = "registration",
):
    message = EmailMessage()

    if purpose == "reset":
        message["Subject"] = "EduAdapt AI - Password Reset"
        action = "password reset"
    else:
        message["Subject"] = "EduAdapt AI - Email Verification"
        action = "verification"

    message["From"] = settings.SMTP_FROM
    message["To"] = recipient

    message.set_content(
        f"Your EduAdapt AI {action} code is {otp}.\n"
        "This code expires in 5 minutes.\n"
        "If you did not request this code, ignore this email."
    )

    host = settings.SMTP_HOST
    port = settings.SMTP_PORT
    timeout = settings.SMTP_TIMEOUT_SECONDS
    mode = settings.SMTP_SECURITY

    # In plaintext mode the settings validator also disallows credentials and
    # non-loopback SMTP hosts. No network fallback is attempted after TLS failure.
    if mode == "none":
        with smtplib.SMTP(host, port, timeout=timeout) as server:
            server.send_message(message)
        return

    context = ssl.create_default_context()
    if mode == "ssl":
        connection = smtplib.SMTP_SSL(
            host, port, timeout=timeout, context=context
        )
    elif mode == "starttls":
        connection = smtplib.SMTP(host, port, timeout=timeout)
    else:
        raise smtplib.SMTPException("Unsupported SMTP security mode.")

    with connection as server:
        if mode == "starttls":
            server.ehlo()
            server.starttls(context=context)
            server.ehlo()
        server.login(
            settings.SMTP_USERNAME,
            settings.SMTP_PASSWORD.get_secret_value(),
        )
        server.send_message(message)
