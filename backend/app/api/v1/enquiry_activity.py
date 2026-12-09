"""Follow-up report for every enquiry type staff open."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_staff_user
from app.db.session import get_db
from app.models.enquiry_activity import EnquiryActivity
from app.models.user import User
from app.schemas.enquiry_activity import (
    EnquiryActivityOut,
    EnquiryActivityReport,
    FollowUpIn,
)
from app.services.enquiry_activity import (
    ENQUIRY_TYPES,
    enquiry_exists,
    first_viewed,
    list_activities,
    record_follow_up,
    record_viewed,
)

router = APIRouter(prefix="/staff/enquiry-activity", tags=["enquiry-activity"])


def _require(db: Session, enquiry_type: str, enquiry_id: int) -> None:
    if enquiry_type not in ENQUIRY_TYPES or not enquiry_exists(
        db, enquiry_type, enquiry_id
    ):
        raise HTTPException(status_code=404, detail="Enquiry not found")


def _report(
    db: Session, enquiry_type: str, enquiry_id: int
) -> EnquiryActivityReport:
    rows = list_activities(db, enquiry_type, enquiry_id)
    follow_up = ""
    found_follow_up = False
    last_viewed_by = None
    last_viewed_at = None
    assigned = first_viewed(db, enquiry_type, enquiry_id)
    for row in rows:
        if not found_follow_up and row.action == "follow_up":
            follow_up = row.follow_up_text or ""
            found_follow_up = True
        if last_viewed_by is None and row.action == "viewed":
            last_viewed_by = row.actor_name
            last_viewed_at = row.created_at
    return EnquiryActivityReport(
        follow_up=follow_up,
        handler_name=assigned.actor_name if assigned else None,
        handler_action="viewed" if assigned else None,
        handler_at=assigned.created_at if assigned else None,
        last_viewed_by=last_viewed_by,
        last_viewed_at=last_viewed_at,
        activities=[_activity_out(row) for row in rows],
    )


def _activity_out(row: EnquiryActivity) -> EnquiryActivityOut:
    return EnquiryActivityOut(
        id=row.id,
        action=row.action,
        actor_user_id=row.actor_user_id,
        actor_name=row.actor_name,
        follow_up_text=row.follow_up_text,
        status_snapshot=row.status_snapshot,
        created_at=row.created_at,
    )


@router.get("/{enquiry_type}/{enquiry_id}", response_model=EnquiryActivityReport)
def get_enquiry_activity(
    enquiry_type: str,
    enquiry_id: int,
    db: Session = Depends(get_db),
    staff: User = Depends(get_staff_user),
) -> EnquiryActivityReport:
    _require(db, enquiry_type, enquiry_id)
    record_viewed(db, enquiry_type, enquiry_id, staff)
    return _report(db, enquiry_type, enquiry_id)


@router.put("/{enquiry_type}/{enquiry_id}/follow-up", response_model=EnquiryActivityReport)
def save_enquiry_follow_up(
    enquiry_type: str,
    enquiry_id: int,
    payload: FollowUpIn,
    db: Session = Depends(get_db),
    staff: User = Depends(get_staff_user),
) -> EnquiryActivityReport:
    _require(db, enquiry_type, enquiry_id)
    record_follow_up(db, enquiry_type, enquiry_id, staff, payload.text)
    return _report(db, enquiry_type, enquiry_id)
