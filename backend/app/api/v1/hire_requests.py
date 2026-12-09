from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.hire_request import HireRequest
from app.models.office_masters import VehicleType
from app.models.user import User
from app.schemas.hire_request import HireRequestCreate, HireRequestOut
from app.core.config import get_settings
from app.services.fleet_availability import type_is_available
from app.services.vehicle_type_listing import HIRE_KINDS, is_coach_kind
from app.services.whatsapp import notify_template

router = APIRouter(prefix="/hire-requests", tags=["hire-requests"])


def _vehicle_label(row: HireRequest) -> str:
    vt = row.vehicle_type
    if vt is None:
        return "Cab"
    make = (vt.make or "").strip()
    kind = (vt.kind or "").strip()
    return " · ".join(part for part in (make, kind) if part) or "Cab"


def hire_request_out(row: HireRequest) -> HireRequestOut:
    vt = row.vehicle_type
    return HireRequestOut(
        id=row.id,
        user_id=row.user_id,
        vehicle_type_id=row.vehicle_type_id,
        vehicle_make=(vt.make if vt else "") or "",
        vehicle_kind=(vt.kind if vt else "") or "",
        trip_type=row.trip_type,
        passengers=row.passengers,
        pickup=row.pickup,
        destination=row.destination,
        departure_date=row.departure_date,
        departure_time=row.departure_time,
        return_date=row.return_date,
        name=row.name,
        phone=row.phone,
        email=row.email,
        gender=row.gender,
        has_gst=row.has_gst,
        gst_number=row.gst_number,
        use_pickup_billing=row.use_pickup_billing,
        estimated_fare=row.estimated_fare,
        notes=row.notes,
        status=row.status,
        created_at=row.created_at,
        updated_at=row.updated_at,
    )


@router.post("", response_model=HireRequestOut, status_code=status.HTTP_201_CREATED)
def create_hire_request(
    payload: HireRequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> HireRequestOut:
    vehicle_type = (
        db.query(VehicleType)
        .filter(VehicleType.id == payload.vehicle_type_id)
        .first()
    )
    if not vehicle_type or (vehicle_type.kind or "") not in HIRE_KINDS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Vehicle type not found",
        )
    if not type_is_available(
        db,
        vehicle_type.id,
        payload.departure_date,
        payload.return_date,
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This cab is not available for the selected dates",
        )
    request = HireRequest(
        user_id=current_user.id,
        vehicle_type_id=vehicle_type.id,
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
        source="website",
    )
    db.add(request)
    db.commit()
    db.refresh(request)
    request.vehicle_type = vehicle_type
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
    is_bus = is_coach_kind(vehicle_type.kind)
    notify_template(
        get_settings().whatsapp_template_hire,
        [
            (
                f"New group bus enquiry #{request.id}"
                if is_bus
                else f"New hire request #{request.id}"
            ),
            (
                f"{_vehicle_label(request)} · "
                f"{request.trip_type} · {request.passengers} passengers"
            ),
            (
                f"{request.pickup} to {request.destination} · "
                f"Pickup {request.departure_date} {request.departure_time} · "
                f"Return {request.return_date or 'None'}"
            ),
            f"GST {gst or 'None'} · {billing}",
            amount,
            request.name,
            request.gender or "None",
            f"{request.phone} · {request.email}",
            request.notes or "None",
        ],
    )
    return hire_request_out(request)


@router.get("/me", response_model=list[HireRequestOut])
def list_my_hire_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[HireRequestOut]:
    rows = (
        db.query(HireRequest)
        .options(joinedload(HireRequest.vehicle_type))
        .filter(HireRequest.user_id == current_user.id)
        .order_by(HireRequest.created_at.desc())
        .all()
    )
    return [hire_request_out(row) for row in rows]
