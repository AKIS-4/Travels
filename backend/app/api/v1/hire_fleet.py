from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.office_masters import VehicleType
from app.schemas.office_masters import HireFleetVehicleOut
from app.services.vehicle_type_listing import hire_fleet_out

router = APIRouter(prefix="/hire/fleet", tags=["hire-fleet"])


@router.get("", response_model=list[HireFleetVehicleOut])
def list_hire_fleet(db: Session = Depends(get_db)) -> list[HireFleetVehicleOut]:
    rows = (
        db.query(VehicleType)
        .filter(
            VehicleType.list_on_hire.is_(True),
            VehicleType.slug.isnot(None),
            VehicleType.slug != "",
        )
        .order_by(VehicleType.make.asc())
        .all()
    )
    return [hire_fleet_out(row) for row in rows]


@router.get("/{slug}", response_model=HireFleetVehicleOut)
def get_hire_fleet_vehicle(
    slug: str, db: Session = Depends(get_db)
) -> HireFleetVehicleOut:
    row = (
        db.query(VehicleType)
        .filter(
            VehicleType.slug == slug.strip(),
            VehicleType.list_on_hire.is_(True),
        )
        .first()
    )
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found")
    return hire_fleet_out(row)
