"""
ApiAccess ORM model – stores every AI API key record issued to an employee.
"""

from datetime import date, datetime

from sqlalchemy import Date, DateTime, Enum, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base


class ApiAccess(Base):
    __tablename__ = "api_access"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True, index=True)

    # ── Core fields ────────────────────────────────────────────────────────
    username: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    application_name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    business_unit: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    it_spoke: Mapped[str] = mapped_column(String(255), nullable=False)
    business_spoke: Mapped[str] = mapped_column(String(255), nullable=False)
    vendor: Mapped[str] = mapped_column(
        Enum(
            "ChatGPT",
            "Gemini",
            "Claude",
            "Microsoft Copilot",
            "GitHub Copilot",
            "AWS Bedrock",
            "Azure OpenAI",
            "Custom",
            name="vendor_enum",
        ),
        nullable=False,
        index=True,
    )
    date_issued: Mapped[date] = mapped_column(Date, nullable=False)
    expiry_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    # ── Audit ──────────────────────────────────────────────────────────────
    created_by: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now()
    )

    # ── Relationship ───────────────────────────────────────────────────────
    creator: Mapped["User"] = relationship("User", back_populates="api_access_records")  # noqa: F821

    def __repr__(self) -> str:
        return f"<ApiAccess id={self.id} username={self.username!r} vendor={self.vendor!r}>"