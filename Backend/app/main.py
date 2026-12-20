
import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Request
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from app.database import engine
from app.models import Base
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from app.routes.auth import router as auth_router
from app.routes.chat import router as chat_router
from app.routes.profile import router as profile_router
from app.routes.quizzes import router as quizzes_router
from app.routes.resources import router as resources_router
from app.config import settings
from app.utils.maintenance import cleanup_loop

@asynccontextmanager
async def lifespan(app: FastAPI):
    stop = asyncio.Event()
    cleanup_task = asyncio.create_task(cleanup_loop(stop))
    try:
        yield
    finally:
        stop.set()
        try:
            await cleanup_task
        finally:
            engine.dispose()


app = FastAPI(
    title="EduAdapt AI Backend",
    version="1.0.0",
    lifespan=lifespan
)

app.include_router(auth_router)
app.include_router(profile_router)
app.include_router(chat_router)
app.include_router(resources_router)
app.include_router(quizzes_router)


@app.middleware("http")
async def protect_browser_requests(request: Request, call_next):
    path = request.url.path
    api_request = path.startswith("/api/")

    # Browser-origin defense: allow these local frontend and Swagger origins.
    # Requests without browser Origin metadata remain usable by API clients.
    if api_request and request.method not in {"GET", "HEAD", "OPTIONS"}:
        origin = request.headers.get("origin")
        fetch_site = request.headers.get("sec-fetch-site")
        if ((origin is not None and origin not in settings.AUTH_ALLOWED_ORIGINS)
                or (origin is None and fetch_site in {"cross-site", "same-site"})):
            return JSONResponse(
                status_code=403,
                content={"detail": "Request origin not allowed"},
                headers={"Cache-Control": "no-store"},
            )

    response = await call_next(request)
    if path.startswith(("/api/auth/", "/api/profile/", "/api/ai-tutor/", "/api/resources/", "/api/quizzes/")):
        response.headers["Cache-Control"] = "no-store"
    return response

@app.get("/")
def root():
    return {"message": "EduAdapt AI Backend is running"}


@app.get("/db-test")
def db_test():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "connected",
            "database": engine.dialect.name
        }

    except SQLAlchemyError:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        )

@app.exception_handler(RequestValidationError)
async def validation_error(request, exc):
    return JSONResponse(
        status_code=422,
        content={
            "detail": [
                {
                    "loc": err["loc"],
                    "msg": err["msg"],
                    "type": err["type"]
                }
                for err in exc.errors()
            ]
        }
    )
