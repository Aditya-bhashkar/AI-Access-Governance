"""
Session factory and the ``get_db`` FastAPI dependency.
"""

from collections.abc import Generator

from sqlalchemy.orm import Session, sessionmaker

from app.db.database import engine

SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
)


def get_db() -> Generator[Session, None, None]:

    db: Session = SessionLocal()
    try:
        yield db
    finally:
        db.close()