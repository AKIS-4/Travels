from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.office_masters import VehicleType
from app.schemas.office_masters import HireFleetVehicleOut
from app.services.fleet_availability import type_is_available
from app.services.vehicle_type_listing import CAB_KINDS, HIRE_KINDS, hire_fleet_out

router = APIRouter(prefix="/hire/fleet", tags=["hire-fleet"])

def _parse_kinds(raw: str | None) -> tuple[str, ...]:
    if not raw:
        return CAB_KINDS
    wanted = tuple(
        part.strip()
        for part in raw.split(",")
        if part.strip() in HIRE_KINDS
    )
    return wanted or CAB_KINDS


def _fleet_types(db: Session, kinds: tuple[str, ...]):
    return db.query(VehicleType).filter(VehicleType.kind.in_(kinds))


@router.get("", response_model=list[HireFleetVehicleOut])
def list_hire_fleet(
    db: Session = Depends(get_db),
    kinds: str | None = Query(default=None),
    from_date: date | None = Query(default=None, alias="from"),
    to_date: date | None = Query(default=None, alias="to"),
) -> list[HireFleetVehicleOut]:
    rows = _fleet_types(db, _parse_kinds(kinds)).order_by(VehicleType.make.asc()).all()
    return [
        hire_fleet_out(row)
        for row in rows
        if type_is_available(db, row.id, from_date, to_date)
    ]


@router.get("/{vehicle_type_id}", response_model=HireFleetVehicleOut)
def get_hire_fleet_vehicle(
    vehicle_type_id: int,
    db: Session = Depends(get_db),
    from_date: date | None = Query(default=None, alias="from"),
    to_date: date | None = Query(default=None, alias="to"),
) -> HireFleetVehicleOut:
    row = (
        db.query(VehicleType)
        .filter(
            VehicleType.id == vehicle_type_id,
            VehicleType.kind.in_(HIRE_KINDS),
        )
        .first()
    )
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found")
    if not type_is_available(db, row.id, from_date, to_date):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vehicle is not available for these dates",
        )
    return hire_fleet_out(row)
