from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.hire_request import HireRequest
from app.models.office_masters import VehicleType
from app.models.user import User
from app.schemas.hire_request import HireRequestCreate, HireRequestOut
from app.core.config import get_settings
from app.services.whatsapp import notify_template

router = APIRouter(prefix="/hire-requests", tags=["hire-requests"])


def _resolve_vehicle_snapshot(
    db: Session, payload: HireRequestCreate
) -> tuple[int | None, str, str]:
    if payload.vehicle_type_id is not None:
        row = (
            db.query(VehicleType)
            .filter(VehicleType.id == payload.vehicle_type_id)
            .first()
        )
        if not row:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Vehicle type not found",
            )
        if not row.list_on_hire:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Vehicle type is not available for hire",
            )
        make = (row.make or "").strip()
        variant = (row.variant or row.category or make).strip()
        return row.id, make[:64], variant[:128]

    vehicle = payload.vehicle.strip()
    variant = payload.vehicle_variant.strip()
    return None, vehicle[:64], variant[:128]


@router.post("", response_model=HireRequestOut, status_code=status.HTTP_201_CREATED)
def create_hire_request(
    payload: HireRequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> HireRequest:
    vehicle_type_id, vehicle, vehicle_variant = _resolve_vehicle_snapshot(db, payload)
    request = HireRequest(
        user_id=current_user.id,
        vehicle_type_id=vehicle_type_id,
        vehicle=vehicle,
        vehicle_variant=vehicle_variant,
        trip_type=payload.trip_type,
        passengers=payload.passengers,
        pickup=payload.pickup.strip(),
        destination=payload.destination.strip(),
        departure_date=payload.departure_date,
        departure_time=payload.departure_time,
        return_date=payload.return_date,
        name=payload.name.strip(),
        phone=payload.phone.strip(),
        email=str(payload.email).lower().strip(),
        gender=(payload.gender or "").strip(),
        has_gst=bool(payload.has_gst),
        gst_number=(payload.gst_number or "").strip() if payload.has_gst else "",
        use_pickup_billing=bool(payload.use_pickup_billing),
        estimated_fare=payload.estimated_fare,
        notes=payload.notes or "",
        status="pending",
    )
    db.add(request)
    db.commit()
    db.refresh(request)
    gst = request.gst_number.strip() if request.has_gst and request.gst_number else ""
    billing = (
        "Billing pickup address"
        if request.use_pickup_billing
        else "Billing separate from pickup"
    )
    if request.estimated_fare is None:
        amount = "None"
    else:
        amount = f"Rs {request.estimated_fare:.2f}".rstrip("0").rstrip(".")
    notify_template(
        get_settings().whatsapp_template_hire,
        [
            f"New hire request #{request.id}",
            (
                f"{request.vehicle} · {request.vehicle_variant} · "
                f"{request.trip_type} · {request.passengers} passengers"
            ),
            (
                f"{request.pickup} to {request.destination} · "
                f"From {request.departure_date} {request.departure_time} · "
                f"Till {request.return_date or 'None'}"
            ),
            f"GST {gst or 'None'} · {billing}",
            amount,
            request.name,
            request.gender or "None",
            f"{request.phone} · {request.email}",
            request.notes or "None",
        ],
    )
    return request


@router.get("/me", response_model=list[HireRequestOut])
def list_my_hire_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[HireRequest]:
    return (
        db.query(HireRequest)
        .filter(HireRequest.user_id == current_user.id)
        .order_by(HireRequest.created_at.desc())
        .all()
    )
