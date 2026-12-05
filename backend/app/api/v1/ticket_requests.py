from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.ticket_request import TicketRequest
from app.models.user import User
from app.schemas.ticket_request import TicketRequestCreate, TicketRequestOut
from app.core.config import get_settings
from app.services.whatsapp import notify_template

router = APIRouter(prefix="/ticket-requests", tags=["ticket-requests"])


def _travel_summary(request: TicketRequest) -> str:
    """Pack class, passengers, train, and boarding into WhatsApp variable {{3}}."""
    parts = [
        f"Class {request.class_or_type or 'None'}",
        f"Passengers {request.passengers}",
    ]
    if request.mode == "train":
        train = " ".join(
            part for part in (request.train_number, request.train_name) if part
        ).strip()
        parts.append(f"Train {train or 'None'}")
    boarding = (request.boarding_at or "").strip()
    parts.append(f"Boarding {boarding or 'None'}")
    return " · ".join(parts)


@router.post("", response_model=TicketRequestOut, status_code=status.HTTP_201_CREATED)
def create_ticket_request(
    payload: TicketRequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TicketRequest:
    request = TicketRequest(
        user_id=current_user.id,
        mode=payload.mode,
        from_city=payload.from_city.strip(),
        to_city=payload.to_city.strip(),
        journey_date=payload.journey_date,
        class_or_type=payload.class_or_type.strip(),
        passengers=payload.passengers,
        train_number=(payload.train_number or "").strip() if payload.mode == "train" else "",
        train_name=(payload.train_name or "").strip() if payload.mode == "train" else "",
        boarding_at=(payload.boarding_at or "").strip(),
        name=payload.name.strip(),
        phone=payload.phone.strip(),
        email=str(payload.email).lower().strip(),
        notes=payload.notes or "",
        status="pending",
    )
    db.add(request)
    db.commit()
    db.refresh(request)
    notify_template(
        get_settings().whatsapp_template_ticket,
        [
            f"New {request.mode} ticket request #{request.id}",
            f"{request.from_city} to {request.to_city} · Date {request.journey_date}",
            _travel_summary(request),
            request.name,
            f"{request.phone} · {request.email}",
            request.notes or "None",
        ],
    )
    return request


@router.get("/me", response_model=list[TicketRequestOut])
def list_my_ticket_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[TicketRequest]:
    return (
        db.query(TicketRequest)
        .filter(TicketRequest.user_id == current_user.id)
        .order_by(TicketRequest.created_at.desc())
        .all()
    )
