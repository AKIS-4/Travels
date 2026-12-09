"""Persist who viewed and who followed up on a staff enquiry."""

from __future__ import annotations

from sqlalchemy.orm import Session, joinedload

from app.models.enquiry_activity import EnquiryActivity
from app.models.forex_request import ForexRequest
from app.models.hire_request import HireRequest
from app.models.ticket_request import TicketRequest
from app.models.tour_request import TourRequest
from app.models.user import User
from app.services.vehicle_type_listing import is_coach_kind

ENQUIRY_TYPES = frozenset(
    {"ticket", "rental", "forex", "tour", "group"}
)
_MODELS = {
    "ticket": TicketRequest,
    "rental": HireRequest,
    "forex": ForexRequest,
    "tour": TourRequest,
    "group": HireRequest,
}


def enquiry_exists(db: Session, enquiry_type: str, enquiry_id: int) -> bool:
    if enquiry_type in ("rental", "group"):
        row = (
            db.query(HireRequest)
            .options(joinedload(HireRequest.vehicle_type))
            .filter(HireRequest.id == enquiry_id)
            .first()
        )
        if row is None:
            return False
        kind = (row.vehicle_type.kind or "").strip() if row.vehicle_type else ""
        is_bus = is_coach_kind(kind)
        return is_bus if enquiry_type == "group" else not is_bus
    model = _MODELS.get(enquiry_type)
    if model is None:
        return False
    return (
        db.query(model.id).filter(model.id == enquiry_id).first() is not None
    )


def _actor_name(user: User) -> str:
    name = (user.name or "").strip()
    if name:
        return name[:255]
    return ((user.email or "").strip() or "Staff")[:255]


def _add(
    db: Session,
    *,
    enquiry_type: str,
    enquiry_id: int,
    action: str,
    actor: User,
    follow_up_text: str | None = None,
    status_snapshot: str | None = None,
) -> EnquiryActivity:
    row = EnquiryActivity(
        enquiry_type=enquiry_type,
        enquiry_id=enquiry_id,
        action=action,
        actor_user_id=actor.id,
        actor_name=_actor_name(actor),
        follow_up_text=follow_up_text,
        status_snapshot=(status_snapshot or None),
    )
    db.add(row)
    return row


def record_viewed(
    db: Session, enquiry_type: str, enquiry_id: int, actor: User
) -> None:
    """One seen row per staff member per enquiry (first open)."""
    already = (
        db.query(EnquiryActivity.id)
        .filter(
            EnquiryActivity.enquiry_type == enquiry_type,
            EnquiryActivity.enquiry_id == enquiry_id,
            EnquiryActivity.action == "viewed",
            EnquiryActivity.actor_user_id == actor.id,
        )
        .first()
    )
    if already is not None:
        return
    _add(
        db,
        enquiry_type=enquiry_type,
        enquiry_id=enquiry_id,
        action="viewed",
        actor=actor,
    )
    db.commit()


def first_viewed(
    db: Session, enquiry_type: str, enquiry_id: int
) -> EnquiryActivity | None:
    """Staff who opened this enquiry first — used as assignee."""
    return (
        db.query(EnquiryActivity)
        .filter(
            EnquiryActivity.enquiry_type == enquiry_type,
            EnquiryActivity.enquiry_id == enquiry_id,
            EnquiryActivity.action == "viewed",
        )
        .order_by(EnquiryActivity.created_at.asc(), EnquiryActivity.id.asc())
        .first()
    )


def update_snapshot(status: str | None, *, notes_changed: bool = False) -> str | None:
    parts: list[str] = []
    cleaned = (status or "").strip()
    if cleaned:
        parts.append(cleaned[:48])
    if notes_changed:
        parts.append("notes")
    return "|".join(parts)[:64] or None


def record_updated(
    db: Session,
    enquiry_type: str,
    enquiry_id: int,
    actor: User,
    status_snapshot: str | None = None,
    *,
    notes_changed: bool = False,
) -> EnquiryActivity:
    """Always insert an update row with the staff who saved. Never skip.

    Caller commits this with the enquiry save.
    """
    return _add(
        db,
        enquiry_type=enquiry_type,
        enquiry_id=enquiry_id,
        action="updated",
        actor=actor,
        status_snapshot=update_snapshot(
            status_snapshot, notes_changed=notes_changed
        ),
    )


def current_follow_up(db: Session, enquiry_type: str, enquiry_id: int) -> str:
    row = (
        db.query(EnquiryActivity)
        .filter(
            EnquiryActivity.enquiry_type == enquiry_type,
            EnquiryActivity.enquiry_id == enquiry_id,
            EnquiryActivity.action == "follow_up",
        )
        .order_by(EnquiryActivity.created_at.desc(), EnquiryActivity.id.desc())
        .first()
    )
    if row is None or row.follow_up_text is None:
        return ""
    return row.follow_up_text


def record_follow_up(
    db: Session,
    enquiry_type: str,
    enquiry_id: int,
    actor: User,
    text: str,
) -> bool:
    """Store the follow-up note. Returns False when the text did not change."""
    cleaned = (text or "").strip()
    if cleaned == current_follow_up(db, enquiry_type, enquiry_id):
        return False
    _add(
        db,
        enquiry_type=enquiry_type,
        enquiry_id=enquiry_id,
        action="follow_up",
        actor=actor,
        follow_up_text=cleaned,
    )
    db.commit()
    return True


def list_activities(
    db: Session, enquiry_type: str, enquiry_id: int, limit: int = 80
) -> list[EnquiryActivity]:
    return (
        db.query(EnquiryActivity)
        .filter(
            EnquiryActivity.enquiry_type == enquiry_type,
            EnquiryActivity.enquiry_id == enquiry_id,
        )
        .order_by(EnquiryActivity.created_at.desc(), EnquiryActivity.id.desc())
        .limit(limit)
        .all()
    )
