"""
FastAPI application factory.

Responsibilities
----------------
- Create and configure the FastAPI instance.
- Register CORS middleware.
- Mount all API routers.
- Install global exception handlers.
- Create database tables on startup (dev convenience; use Alembic in prod).
"""

from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI, HTTPException, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError

from app.api.routes import auth, api_access
from app.core.config import settings
from app.db.database import Base, engine
from app.utils.response import err


# ── Lifespan ─────────────────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """
    Startup: create tables if they don't exist yet (safe for development).
    In production, replace this with ``alembic upgrade head``.
    """
    Base.metadata.create_all(bind=engine)
    yield
    # Shutdown: nothing to do; SQLAlchemy disposes the pool automatically.


# ── Application ───────────────────────────────────────────────────────────────
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "Centralized REST API for managing AI API access records within an organization. "
        "Built with FastAPI · SQLAlchemy 2.0 · PostgreSQL."
    ),
    contact={"name": "IT Governance Team", "email": "it-admin@example.com"},
    license_info={"name": "MIT"},
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(auth.router)
app.include_router(api_access.router)


# ── Global exception handlers ─────────────────────────────────────────────────

@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException) -> JSONResponse:
    """Return every HTTPException in the standard envelope format."""
    return JSONResponse(
        status_code=exc.status_code,
        content=err(message=str(exc.detail)),
        headers=getattr(exc, "headers", None),
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    """Return Pydantic validation errors as a 422 with a readable message."""
    # Flatten the error list into human-friendly strings
    messages = []
    for error in exc.errors():
        loc = " → ".join(str(l) for l in error["loc"] if l != "body")
        messages.append(f"{loc}: {error['msg']}" if loc else error["msg"])

    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content=err(
            message="Validation failed.",
            data={"errors": messages},
        ),
    )


@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_exception_handler(request: Request, exc: SQLAlchemyError) -> JSONResponse:
    """Catch unhandled database errors before they reach the client."""
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content=err(message="A database error occurred. Please try again later."),
    )


@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Last-resort handler for truly unexpected errors."""
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content=err(message="An unexpected server error occurred."),
    )


# ── Health check ──────────────────────────────────────────────────────────────

@app.get("/", tags=["Health"], summary="Health check")
def root() -> dict:
    """Returns 200 OK with service metadata. Used by load-balancer probes."""
    return {
        "success": True,
        "message": f"{settings.APP_NAME} is running.",
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
    }


@app.get("/health", tags=["Health"], summary="Liveness probe")
def health() -> dict:
    return {"status": "ok"}