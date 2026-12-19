# EduAdapt AI

EduAdapt AI is an adaptive learning platform being developed as a final-year diploma project. The monorepo contains the React frontend and FastAPI backend.

## Current status

- Authentication: registration with email OTP, login/logout, sessions, password reset, protected routes, and profile preferences.
- Local security controls: password hashing, OTP expiry, authentication rate limits, session cleanup, and browser-origin checks.
- Curriculum database: course → semester → syllabus → subject → unit → topic.
- Curriculum API integration, adaptive learning, and AI features are still under development.

## Project structure

```text
Edu-Adapt-Final/
├── frontend/
│   ├── src/
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
├── backend/
│   ├── app/
│   ├── migrations/
│   ├── tests/
│   ├── alembic.ini
│   ├── .env.example
│   ├── requirements.txt
│   ├── requirements-dev.txt
│   └── requirements-lock.txt
├── .gitignore
├── CONTRIBUTING.md
└── README.md
```

## Prerequisites

- Git
- Python 3.14 (match the team's tested Python major/minor version)
- Node.js and npm (use a supported Node version compatible with the committed frontend lockfile)
- [Mailpit](https://github.com/axllent/mailpit/releases) for local email testing only
- VS Code or another editor

Commands below use Windows PowerShell. Start from the cloned repository root. Use a trusted local checkout and keep all services bound to localhost for development.

## 1. Set up the backend

Open a terminal:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-lock.txt
python -m pip check
```

The lockfile is generated from the team's working virtual environment. If it is missing, ask the team maintainer to commit it; `requirements-dev.txt` is the editable dependency list, not the tested resolved lock. If activation is unavailable, use `.\.venv\Scripts\python.exe` instead of `python` in the backend commands and `python -m alembic` for migrations.

For a **new installation only**, copy the environment template:

```powershell
Copy-Item .env.example .env
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

Open `backend/.env`, replace the `OTP_SECRET` placeholder with the generated value, and save. Keep it private. The template uses `sqlite:///./eduadapt.db`, local Mailpit SMTP, and a non-secure cookie for local HTTP only. Do not change the secret in another teammate's working environment or copy their `.env`.

Create/update the local database schema and run tests:

```powershell
python -m alembic upgrade head
python -m unittest discover -s tests -p test_auth_security.py -v
python -m uvicorn app.main:app --reload
```

The migration creates `backend/eduadapt.db` if it does not already exist. Every developer has a separate local SQLite database and must create their own test accounts. Do not copy someone else's database into the repository. Always run backend commands from `backend/` because the current settings use paths relative to that directory.

Backend: http://127.0.0.1:8000/

Swagger API docs: http://127.0.0.1:8000/docs

Database health check: http://127.0.0.1:8000/db-test

## 2. Start Mailpit

Download the appropriate binary from the official release page, extract it and verify it using the published release guidance; do not bypass security warnings. In a separate terminal, from the extracted Windows binary directory:

```powershell
.\mailpit.exe --smtp 127.0.0.1:1025 --listen 127.0.0.1:8025
```

Open http://127.0.0.1:8025/ to view signup and password-reset OTP messages. Mailpit captures messages locally; it does not send messages to real inboxes. Use fictional test accounts. Keep the process running while testing authentication.

## 3. Start the frontend

Open another terminal at the repository root:

```powershell
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173/. Vite proxies `/api` requests to the backend at `127.0.0.1:8000`; use the Vite frontend URL for browser authentication. Run `npm run build` to check the production build. If port 5173 is unavailable, stop the conflicting process or coordinate changes to backend allowed origins and the Vite configuration; do not silently use an unapproved origin.

## 4. Daily development

- Start Mailpit, the backend, and the frontend in separate terminals.
- Pull the latest changes on `main` before creating a feature branch.
- After pulling migrations, run `python -m alembic upgrade head` inside `backend/`.
- If dependency files change, install from the updated lockfiles (`npm ci` / `python -m pip install -r requirements-lock.txt`). For an exact clean Python reinstall, create a fresh virtual environment.
- Use [CONTRIBUTING.md](CONTRIBUTING.md) for branches, pull requests, reviews, and migration coordination.

## Database strategy

SQLite is used during development. SQLAlchemy models and Alembic migrations provide one shared schema. A future migration to PostgreSQL will need driver/configuration changes, schema and data migration, and PostgreSQL-specific integration testing; it is not yet tested end-to-end.

## Files to share

Commit source code, migration scripts (including `migrations/env.py` and `migrations/versions/`), `.env.example`, dependency lists and lockfiles, tests, and documentation. Never commit real `.env` files, passwords, secret keys, local databases, virtual environments or generated frontend builds. A `.gitignore` does not remove files already tracked by Git. If secrets have ever been committed, notify the team and rotate exposed credentials; removing a file in a later commit does not erase history.

## Scope

This is a local development setup. Public deployment requires HTTPS and secure cookies, a real authenticated TLS email provider, trusted proxy/IP configuration, appropriate rate-limit and origin settings, privacy/security review, and deployment testing.
