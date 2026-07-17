

from datetime import date, timedelta
from typing import Optional

from sqlalchemy import String, asc, cast, desc, func, or_, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.api_access import ApiAccess
from app.schemas.api_access import ApiAccessCreate, ApiAccessUpdate
from app.utils.status import EXPIRING_SOON_DAYS, compute_status


def _apply_filters(
    stmt,
    search: Optional[str],
    vendor: Optional[str],
    business_unit: Optional[str],
    issue_date_from: Optional[date],
    issue_date_to: Optional[date],
    expiry_date_from: Optional[date],
    expiry_date_to: Optional[date],
    status: Optional[str],
):
    if search:
        q = f"%{search.lower()}%"
        stmt = stmt.where(
            or_(
                func.lower(ApiAccess.username).like(q),
                func.lower(ApiAccess.application_name).like(q),
                func.lower(ApiAccess.business_unit).like(q),
                func.lower(cast(ApiAccess.vendor, String)).like(q),
            )
        )
    if vendor:
        stmt = stmt.where(ApiAccess.vendor == vendor)
    if business_unit:
        stmt = stmt.where(func.lower(ApiAccess.business_unit) == business_unit.lower())
    if issue_date_from:
        stmt = stmt.where(ApiAccess.date_issued >= issue_date_from)
    if issue_date_to:
        stmt = stmt.where(ApiAccess.date_issued <= issue_date_to)
    if expiry_date_from:
        stmt = stmt.where(ApiAccess.expiry_date >= expiry_date_from)
    if expiry_date_to:
        stmt = stmt.where(ApiAccess.expiry_date <= expiry_date_to)
    if status:
        today = date.today()
        if status == "Active":
            stmt = stmt.where(ApiAccess.expiry_date > today + timedelta(days=EXPIRING_SOON_DAYS))
        elif status == "Expiring Soon":
            stmt = stmt.where(
                ApiAccess.expiry_date >= today,
                ApiAccess.expiry_date <= today + timedelta(days=EXPIRING_SOON_DAYS),
            )
        elif status == "Expired":
            stmt = stmt.where(ApiAccess.expiry_date < today)
    return stmt


def _apply_sorting(stmt, sort_by: str, sort_order: str):
    column_map: dict[str, any] = {
        "id": ApiAccess.id,
        "username": ApiAccess.username,
        "application_name": ApiAccess.application_name,
        "business_unit": ApiAccess.business_unit,
        "it_spoke": ApiAccess.it_spoke,
        "business_spoke": ApiAccess.business_spoke,
        "vendor": ApiAccess.vendor,
        "date_issued": ApiAccess.date_issued,
        "dateIssued": ApiAccess.date_issued,  # Support camelCase from frontend
        "expiry_date": ApiAccess.expiry_date,
        "expiryDate": ApiAccess.expiry_date,  # Support camelCase from frontend
        "created_at": ApiAccess.created_at,
        "updated_at": ApiAccess.updated_at,
    }
    col = column_map.get(sort_by, ApiAccess.id)
    return stmt.order_by(asc(col) if sort_order == "asc" else desc(col))


def get_api_access_list(
    db: Session,
    *,
    page: int = 1,
    limit: int = 10,
    search: Optional[str] = None,
    vendor: Optional[str] = None,
    business_unit: Optional[str] = None,
    issue_date_from: Optional[date] = None,
    issue_date_to: Optional[date] = None,
    expiry_date_from: Optional[date] = None,
    expiry_date_to: Optional[date] = None,
    status: Optional[str] = None,
    sort_by: str = "created_at",
    sort_order: str = "desc",
) -> tuple[list[ApiAccess], int]:

    base_stmt = select(ApiAccess)
    base_stmt = _apply_filters(
        base_stmt, search, vendor, business_unit,
        issue_date_from, issue_date_to, expiry_date_from, expiry_date_to, status,
    )

    # Count before pagination
    count_stmt = select(func.count()).select_from(base_stmt.subquery())
    total: int = db.execute(count_stmt).scalar_one()

    # Apply sort + pagination
    base_stmt = _apply_sorting(base_stmt, sort_by, sort_order)
    base_stmt = base_stmt.offset((page - 1) * limit).limit(limit)

    records = list(db.execute(base_stmt).scalars().all())
    return records, total


def get_api_access_by_id(db: Session, record_id: int) -> Optional[ApiAccess]:
    return db.execute(select(ApiAccess).where(ApiAccess.id == record_id)).scalars().first()


def create_api_access(
    db: Session, payload: ApiAccessCreate, created_by: int
) -> ApiAccess:
    record = ApiAccess(
        username=payload.username,
        application_name=payload.application_name,
        business_unit=payload.business_unit,
        it_spoke=payload.it_spoke,
        business_spoke=payload.business_spoke,
        vendor=payload.vendor,
        date_issued=payload.date_issued,
        expiry_date=payload.expiry_date,
        notes=payload.notes,
        created_by=created_by,
    )
    try:
        db.add(record)
        db.commit()
        db.refresh(record)
    except SQLAlchemyError:
        db.rollback()
        raise
    return record


def update_api_access(
    db: Session, record: ApiAccess, payload: ApiAccessUpdate
) -> ApiAccess:
    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(record, field, value)
    try:
        db.commit()
        db.refresh(record)
    except SQLAlchemyError:
        db.rollback()
        raise
    return record


def delete_api_access(db: Session, record: ApiAccess) -> None:
    try:
        db.delete(record)
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        raise