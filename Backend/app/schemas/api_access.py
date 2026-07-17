"""
Pydantic schemas for the ApiAccess model.


"""

from datetime import date, datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

# Allowed vendor values (mirrors the DB enum)
VendorLiteral = Literal[
    "ChatGPT",
    "Gemini",
    "Claude",
    "Microsoft Copilot",
    "GitHub Copilot",
    "AWS Bedrock",
    "Azure OpenAI",
    "Custom",
]

StatusLiteral = Literal["Active", "Expiring Soon", "Expired"]


class ApiAccessBase(BaseModel):
    username: str = Field(..., min_length=1, max_length=255, description="Employee username.")
    application_name: str = Field(..., min_length=1, max_length=255, alias="applicationName")
    business_unit: str = Field(..., min_length=1, max_length=255, alias="businessUnit")
    it_spoke: str = Field(..., min_length=1, max_length=255, alias="itSpoke")
    business_spoke: str = Field(..., min_length=1, max_length=255, alias="businessSpoke")
    vendor: VendorLiteral = Field(..., description="AI vendor providing the API.")
    date_issued: date = Field(..., description="Date the key was issued.", alias="dateIssued")
    expiry_date: date = Field(..., description="Date the key expires.", alias="expiryDate")
    notes: Optional[str] = Field(default=None, max_length=2000)

    model_config = ConfigDict(
        populate_by_name=True,  # Allow both camelCase (alias) and snake_case
        from_attributes=True,   # Allow ORM model conversion
    )

    @model_validator(mode="after")
    def expiry_must_be_after_issue(self) -> "ApiAccessBase":
        if self.expiry_date <= self.date_issued:
            raise ValueError("expiry_date must be strictly after date_issued.")
        return self


class ApiAccessCreate(ApiAccessBase):
    """Schema for POST /api-access."""
    pass


class ApiAccessUpdate(BaseModel):
    """Schema for PUT /api-access/{id} — every field is optional."""

    username: Optional[str] = Field(default=None, min_length=1, max_length=255)
    application_name: Optional[str] = Field(default=None, min_length=1, max_length=255, alias="applicationName")
    business_unit: Optional[str] = Field(default=None, min_length=1, max_length=255, alias="businessUnit")
    it_spoke: Optional[str] = Field(default=None, min_length=1, max_length=255, alias="itSpoke")
    business_spoke: Optional[str] = Field(default=None, min_length=1, max_length=255, alias="businessSpoke")
    vendor: Optional[VendorLiteral] = None
    date_issued: Optional[date] = Field(default=None, alias="dateIssued")
    expiry_date: Optional[date] = Field(default=None, alias="expiryDate")
    notes: Optional[str] = Field(default=None, max_length=2000)

    model_config = ConfigDict(
        populate_by_name=True,  # Accept both camelCase and snake_case
        from_attributes=True,
    )

    @model_validator(mode="after")
    def expiry_after_issue_if_both_present(self) -> "ApiAccessUpdate":
        if self.date_issued and self.expiry_date:
            if self.expiry_date <= self.date_issued:
                raise ValueError("expiry_date must be strictly after date_issued.")
        return self


class ApiAccessResponse(ApiAccessBase):
    """Full record returned from all read/write endpoints."""

    id: int
    status: StatusLiteral  # computed in the service layer, never stored in DB
    created_by: Optional[int] = Field(default=None, alias="createdBy")
    created_at: datetime = Field(..., alias="createdAt")
    updated_at: datetime = Field(..., alias="updatedAt")

    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True,  # Support both camelCase and snake_case
    )


class PaginationMeta(BaseModel):
    page: int
    limit: int
    total: int
    total_pages: int


class ApiResponse(BaseModel):
    """Standard envelope for every API response."""

    success: bool = True
    message: str = "OK"
    data: object = None
    pagination: Optional[PaginationMeta] = None