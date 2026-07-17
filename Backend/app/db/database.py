"""
SQLAlchemy engine and declarative base.


"""

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase

from app.core.config import settings

# pool_pre_ping=True drops stale connections before use
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20,
    echo=settings.DEBUG,  # log SQL statements in development
)


class Base(DeclarativeBase):
    """Single base class for all ORM models."""
    pass