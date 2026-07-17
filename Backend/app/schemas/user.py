"""
Pydantic schemas for the User model.
"""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255, description="Full name of the user.")
    email: EmailStr = Field(..., description="Unique email address.")
    role: Literal["admin", "super_admin"] = Field(default="admin")


class UserCreate(UserBase):
    password: str = Field(..., min_length=8, description="Plain-text password (min 8 chars).")


class UserUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=255)
    email: EmailStr | None = None
    role: Literal["admin", "super_admin"] | None = None
    password: str | None = Field(default=None, min_length=8)


class UserResponse(UserBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)