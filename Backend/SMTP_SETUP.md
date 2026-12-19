# EduAdapt AI email delivery (local and Gmail)

The existing email utility, OTP APIs and database schema stay compatible. Mailpit is still the default. The new transport uses verified TLS before authenticating to a remote SMTP server. The Google App Password option is intended only for a small project demonstration with an eligible, authorized project mailbox. Google recommends OAuth over app passwords where available. Use an approved transactional mail service or OAuth/managed relay for a production deployment.

## Apply

1. Back up local changes and stop Uvicorn.
2. From the monorepo root, create a feature branch from updated main.
3. Copy the supplied Backend files to the existing Backend folder. This replaces the previous config, email utility, environment example, and auth test suite (only its SMTP test settings are changed), and adds an SMTP test suite. No change to the live .env, database, frontend, dependencies or migrations.
4. With the backend virtual environment active, run from Backend:

   ```powershell
   python -m unittest discover -s tests -p test_smtp.py -v
   python -m unittest discover -s tests -p test_auth_security.py -v
   ```

   Both suites use mocked email delivery. The authentication suite isolates its Mailpit settings so it will not use a real mailbox, even if the local .env uses Gmail. The suites can be executed separately as above.

## Configure Gmail

Use only a project mailbox you are authorized to manage. Prefer a dedicated mailbox, not personal or shared account credentials. If using a school or managed account, ask its administrator; do not circumvent account restrictions.

1. Check Google's official [app-password documentation](https://support.google.com/accounts/answer/185833). The mailbox must already support or be eligible to enable 2-Step Verification.
2. If app passwords are available, generate a dedicated app password for EduAdapt AI at https://myaccount.google.com/apppasswords. If the option is unavailable, stop and use an administrator-approved alternative. Do not change account safeguards to make it appear.
3. Edit only the SMTP lines in your existing Backend/.env. Do not change DATABASE_URL, OTP_SECRET, SESSION_COOKIE_SECURE, or rate-limit settings. For Gmail:

   ```dotenv
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURITY=starttls
   SMTP_USERNAME=YOUR_PROJECT_GMAIL
   SMTP_PASSWORD=YOUR_APP_PASSWORD
   SMTP_FROM=YOUR_PROJECT_GMAIL
   SMTP_TIMEOUT_SECONDS=10
   ```

   Replace placeholders with the authorized mailbox's full email address and generated app password (omit display grouping spaces). Never use the normal Google account password. Keep the app password private and out of Git, screenshots, chat and logs. Confirm the real .env is ignored by Git. Teammates should keep their own local Mailpit settings unless they are authorized to manage the mail service.

4. Run one controlled delivery test from Backend, using your own authorized test inbox as the destination:

   ```powershell
   python -c "from app.utils.email import send_otp_email; send_otp_email(input('Your own test email address: ').strip(), '123456')"
   ```

   The example code is not a usable account OTP; it only checks email transport. Check your inbox and spam folder. Do not send test messages to unrelated people.

5. Restart Uvicorn and test with real signup and password-reset requests for your own test account. The reset API deliberately returns a generic response even if delivery fails, so verify receipt in the actual inbox. Do not share OTPs or real passwords. OTP expiry and rate limits remain unchanged. Failed delivery may still consume a resend/attempt budget; wait for the existing cooldown before retrying.

## Switch back to Mailpit

Change only these SMTP lines in the local .env:

```dotenv
SMTP_HOST=127.0.0.1
SMTP_PORT=1025
SMTP_SECURITY=none
SMTP_USERNAME=
SMTP_PASSWORD=
SMTP_FROM=noreply@example.com
SMTP_TIMEOUT_SECONDS=10
```

Restart the backend and keep Mailpit running locally. Never allow credentials to be sent with SMTP_SECURITY=none; the backend rejects this configuration and rejects unencrypted SMTP hosts other than loopback.

## Troubleshooting

- SMTP 535 authentication failure: verify the authorized sender mailbox and generated app password locally, and check whether app passwords are supported. Do not paste your credentials into chat or terminal output.
- Connection timeout: check network connectivity and whether outbound port 587 is available. Do not disable security software or TLS validation.
- TLS certificate error: keep validation enabled and investigate the trusted certificate/network setup.
- SMTP 503 from registration: check the configured transport; wait for the existing cooldown before retrying.
- Message accepted but missing: check spam, account sending policies, and use your own address for tests. SMTP acceptance is not a guarantee of inbox delivery.

Revoke an app password in your Google account if it is no longer needed or has been exposed. Real delivery and Google account eligibility must be tested on the user's machine. The SMTP unit tests use mocks and do not confirm real delivery.
