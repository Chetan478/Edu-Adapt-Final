import smtplib
from email.message import EmailMessage
from app.config import settings


def send_otp_email(
    recipient: str,
    otp: str,
    purpose: str = "registration"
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

    with smtplib.SMTP(
        settings.SMTP_HOST,
        settings.SMTP_PORT,
        timeout=10
    ) as server:
        server.send_message(message)