from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.forex_request import ForexRequest
from app.models.user import User
from app.schemas.forex_request import ForexRequestCreate, ForexRequestOut
from app.core.config import get_settings
from app.services.whatsapp import notify_template

router = APIRouter(prefix="/forex-requests", tags=["forex-requests"])


@router.post("", response_model=ForexRequestOut, status_code=status.HTTP_201_CREATED)
def create_forex_request(
    payload: ForexRequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ForexRequest:
    request = ForexRequest(
        user_id=current_user.id,
        from_currency=payload.from_currency.upper().strip(),
        to_currency=payload.to_currency.upper().strip(),
        amount=payload.amount,
        purpose=payload.purpose.strip() or "Travel",
        name=payload.name.strip(),
        phone=payload.phone.strip(),
        email=str(payload.email).lower().strip(),
        notes=payload.notes or "",
        status="pending",
    )
    db.add(request)
    db.commit()
    db.refresh(request)
    amount = f"{request.amount:.2f}".rstrip("0").rstrip(".")
    notify_template(
        get_settings().whatsapp_template_forex,
        [
            f"New forex enquiry #{request.id}",
            (
                f"{request.from_currency} to {request.to_currency} · "
                f"Amount {amount} {request.from_currency} · "
                f"Purpose {request.purpose}"
            ),
            request.name,
            f"{request.phone} · {request.email}",
            request.notes or "None",
        ],
    )
    return request


@router.get("/me", response_model=list[ForexRequestOut])
def list_my_forex_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[ForexRequest]:
    return (
        db.query(ForexRequest)
        .filter(ForexRequest.user_id == current_user.id)
        .order_by(ForexRequest.created_at.desc())
        .all()
    )
