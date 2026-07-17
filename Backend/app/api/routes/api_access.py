"""
API Access routes – full CRUD with search, filter, sort, and pagination.

All endpoints require a valid JWT bearer token.
"""

from datetime import date
from typing import Optional

from fastapi import APIRouter, HTTPException, Query, status

from app.crud.api_access import (
    create_api_access,
    delete_api_access,
    get_api_access_by_id,
    get_api_access_list,
    update_api_access,
)
from app.dependencies import CurrentUser, DBSession
from app.schemas.api_access import (
    ApiAccessCreate,
    ApiAccessResponse,
    ApiAccessUpdate,
)
from app.utils.response import ok
from app.utils.status import compute_status

router = APIRouter(prefix="/api-access", tags=["API Access"])

# ── Helpers ──────────────────────────────────────────────────────────────────

def _serialize(record) -> dict:
    """Convert an ORM record to a dict (camelCase keys), injecting the
    computed status BEFORE validation.

    NOTE: ``ApiAccessResponse.status`` is a required field, but the ORM
    model has no ``status`` column (it's intentionally never stored — see
    utils/status.py). Pydantic's ``model_validate(record, from_attributes=True)``
    reads attributes directly off the ORM object, and since ``record.status``
    doesn't exist, that call raises ``ValidationError: Field required``.
    Building an explicit dict with `status` already present avoids that.
    """
    payload = {
        "id": record.id,
        "username": record.username,
        "application_name": record.application_name,
        "business_unit": record.business_unit,
        "it_spoke": record.it_spoke,
        "business_spoke": record.business_spoke,
        "vendor": record.vendor,
        "date_issued": record.date_issued,
        "expiry_date": record.expiry_date,
        "notes": record.notes,
        "status": compute_status(record.expiry_date),
        "created_by": record.created_by,
        "created_at": record.created_at,
        "updated_at": record.updated_at,
    }
    return ApiAccessResponse.model_validate(payload).model_dump(by_alias=True)


def _get_or_404(db, record_id: int):
    record = get_api_access_by_id(db, record_id)
    if record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"API access record with id={record_id} not found.",
        )
    return record


# ── Endpoints ────────────────────────────────────────────────────────────────

@router.get(
    "",
    summary="List API access records",
    description=(
        "Returns a paginated list of records. Supports full-text search, "
        "field-level filters, and column-level sorting."
    ),
)
def list_api_access(
    db: DBSession,
    _: CurrentUser,
    # Pagination
    page: int = Query(default=1, ge=1, description="Page number (1-based)."),
    limit: int = Query(default=10, ge=1, le=500, description="Rows per page."),
    # Search
    search: Optional[str] = Query(default=None, description="Search across username, app, unit, vendor."),
    # Filters
    vendor: Optional[str] = Query(default=None, description="Filter by vendor name."),
    business_unit: Optional[str] = Query(default=None, description="Filter by business unit."),
    issue_date_from: Optional[date] = Query(default=None),
    issue_date_to: Optional[date] = Query(default=None),
    expiry_date_from: Optional[date] = Query(default=None),
    expiry_date_to: Optional[date] = Query(default=None),
    status: Optional[str] = Query(default=None, description="Active | Expiring Soon | Expired"),
    # Sorting
    sort_by: str = Query(default="created_at", description="Column to sort by."),
    sort_order: str = Query(default="desc", pattern="^(asc|desc)$"),
) -> dict:
    records, total = get_api_access_list(
        db,
        page=page,
        limit=limit,
        search=search,
        vendor=vendor,
        business_unit=business_unit,
        issue_date_from=issue_date_from,
        issue_date_to=issue_date_to,
        expiry_date_from=expiry_date_from,
        expiry_date_to=expiry_date_to,
        status=status,
        sort_by=sort_by,
        sort_order=sort_order,
    )
    return ok(
        data=[_serialize(r) for r in records],
        message=f"{total} record(s) found.",
        page=page,
        limit=limit,
        total=total,
    )


@router.get(
    "/{record_id}",
    summary="Get a single API access record by ID",
)
def get_api_access(record_id: int, db: DBSession, _: CurrentUser) -> dict:
    record = _get_or_404(db, record_id)
    return ok(data=_serialize(record), message="Record retrieved.")


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    summary="Create a new API access record",
)
def create_api_access_record(
    payload: ApiAccessCreate,
    db: DBSession,
    current_user: CurrentUser,
) -> dict:
    record = create_api_access(db, payload, created_by=current_user.id)
    return ok(data=_serialize(record), message="Record created successfully.")


@router.put(
    "/{record_id}",
    summary="Update an existing API access record",
)
def update_api_access_record(
    record_id: int,
    payload: ApiAccessUpdate,
    db: DBSession,
    _: CurrentUser,
) -> dict:
    record = _get_or_404(db, record_id)

    # Validate expiry > issue after partial update is applied
    new_issue = payload.date_issued or record.date_issued
    new_expiry = payload.expiry_date or record.expiry_date
    if new_expiry <= new_issue:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="expiry_date must be strictly after date_issued.",
        )

    updated = update_api_access(db, record, payload)
    return ok(data=_serialize(updated), message="Record updated successfully.")


@router.delete(
    "/{record_id}",
    summary="Delete an API access record",
)
def delete_api_access_record(
    record_id: int,
    db: DBSession,
    _: CurrentUser,
) -> dict:
    record = _get_or_404(db, record_id)
    delete_api_access(db, record)
    return ok(data={"id": record_id}, message="Record deleted successfully.")