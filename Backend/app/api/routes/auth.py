"""
Authentication routes.

POST /auth/register  – create a new admin account
POST /auth/login     – exchange credentials for a JWT
"""

from datetime import timedelta

from fastapi import APIRouter, HTTPException, status
from sqlalchemy.exc import IntegrityError

from app.core.config import settings
from app.core.security import create_access_token, verify_password
from app.crud.user import create_user, get_user_by_email
from app.dependencies import DBSession
from app.schemas.auth import LoginRequest, TokenResponse
from app.schemas.user import UserCreate, UserResponse
from app.utils.response import ok

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    status_code=status.HTTP_201_CREATED,
    summary="Register a new administrator account",
    description="Creates a new user with role **admin** or **super_admin**.",
)
def register(payload: UserCreate, db: DBSession) -> dict:
    if get_user_by_email(db, payload.email):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"An account with email '{payload.email}' already exists.",
        )
    try:
        user = create_user(db, payload)
    except IntegrityError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered.",
        )

    return ok(
        data=UserResponse.model_validate(user).model_dump(),
        message="Account created successfully.",
    )


@router.post(
    "/login",
    summary="Authenticate and obtain a JWT access token",
)
def login(payload: LoginRequest, db: DBSession) -> dict:
    user = get_user_by_email(db, payload.email)
    if user is None or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    expire_minutes = settings.ACCESS_TOKEN_EXPIRE_MINUTES
    token = create_access_token(
        subject=user.id,
        expires_delta=timedelta(minutes=expire_minutes),
    )

    token_data = TokenResponse(
        access_token=token,
        token_type="bearer",
        expires_in=expire_minutes * 60,
        user=UserResponse.model_validate(user),
    )
    return ok(data=token_data.model_dump(), message="Login successful.")