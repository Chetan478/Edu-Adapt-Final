# EduAdapt authentication security update (local development)

## Apply to an existing development checkout

1. Stop Uvicorn and back up the local SQLite database and any uncommitted code.
2. Copy the files in this update into the matching paths. Keep your working `.env` unchanged. New settings have defaults. Never commit the actual `.env` or database.
3. Activate the backend virtual environment, then run `python -m pip install -r requirements-dev.txt`.
4. Run `alembic revision --autogenerate -m "Add authentication rate limits"`. Inspect the migration before applying; expect the new `auth_rate_limits` table and its expiry index, not drops or unrelated schema changes. Run `alembic upgrade head`.
5. Run `python -m unittest discover -s tests -p test_auth_security.py -v`. Tests override environment settings, use a separate temporary SQLite file and intercept email delivery. No live accounts are touched.
6. Start `python -m uvicorn app.main:app --reload`. Keep Mailpit running. The existing frontend needs no changes.

## Configuration and behavior

- Login: 5 submissions per email and 30 per IP per fixed 15-minute window by default. Both successful and failed submissions count. A temporary HTTP 429 includes `Retry-After`. Fixed windows can permit bursts spanning a boundary and deliberate failures can briefly affect a legitimate account; tune and monitor before deployment.
- Registration/reset: existing per-email OTP limits remain; shared IP caps default to 20 code requests and 60 OTP verification submissions per fixed 30-minute window.
- The rate-limit table uses HMAC bucket identifiers instead of storing raw emails or IPs. SQLite and PostgreSQL both have atomic upsert support through their SQLAlchemy dialects. Use a trusted reverse proxy setup in production; do not trust arbitrary forwarded IP headers. In local proxied development clients can share the loopback IP budget.
- Cleanup runs at startup and every 15 minutes. It removes expired sessions and rate buckets, and only clears expired OTP rows once their rate history and resend cooldown have elapsed. Run `python -m app.utils.maintenance` for a manual cleanup when necessary; it does not delete registered users.
- Unsafe browser API requests from unlisted origins are rejected. The default allowlist covers local Vite and Swagger ports. API clients without browser origin metadata remain supported. Override `AUTH_ALLOWED_ORIGINS` with a JSON array if your development ports differ.
- Auth and profile responses use `Cache-Control: no-store`. Existing validation responses already omit raw inputs.
- Generate a random per-installation OTP secret with `python -c "import secrets; print(secrets.token_urlsafe(32))"`. Existing strong secrets can be retained. Changing it invalidates outstanding OTP challenges and old limiter identifiers, but does not change existing password hashes.
- `.env.example` is a template for a NEW setup, not a replacement for your working `.env`. The secure-cookie setting may be disabled for local HTTP only. Production requires HTTPS and secure cookies.

## Still needed before public deployment

Use real authenticated/TLS email delivery, configure the trusted reverse proxy and origins, review CSRF protections and registration account-enumeration behavior, tune abuse limits, monitor and schedule cleanup centrally when scaling, pin tested dependencies, and conduct integration/security tests against the deployed configuration. The new implementation is a local development hardening step, not a production security certification.
