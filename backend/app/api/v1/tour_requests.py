from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.tour_request import TourRequest
from app.models.user import User
from app.schemas.tour_request import TourRequestCreate, TourRequestOut
from app.core.config import get_settings
from app.services.whatsapp import notify_template

router = APIRouter(prefix="/tour-requests", tags=["tour-requests"])


@router.post("", response_model=TourRequestOut, status_code=status.HTTP_201_CREATED)
def create_tour_request(
    payload: TourRequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TourRequest:
    destination = payload.destination.strip()
    request = TourRequest(
        user_id=current_user.id,
        tour_title=destination,
        departure_city=payload.departure_city.strip(),
        preferred_date=payload.preferred_date,
        return_date=payload.return_date,
        trip_type=payload.trip_type.strip() or "Leisure",
        travelers=payload.travelers,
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
        get_settings().whatsapp_template_tour,
        [
            f"New tour enquiry #{request.id}",
            (
                f"{request.tour_title} · "
                f"From {request.departure_city or 'None'} · "
                f"{request.trip_type} · "
                f"{request.travelers} travelers"
            ),
            (
                f"Start {request.preferred_date or 'None'} · "
                f"Return {request.return_date or 'None'}"
            ),
            request.name,
            f"{request.phone} · {request.email}",
            request.notes or "None",
        ],
    )
    return request


@router.get("/me", response_model=list[TourRequestOut])
def list_my_tour_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[TourRequest]:
    return (
        db.query(TourRequest)
        .filter(TourRequest.user_id == current_user.id)
        .order_by(TourRequest.created_at.desc())
        .all()
    )
