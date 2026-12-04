from datetime import date, datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, model_validator


class HireRequestCreate(BaseModel):
    vehicle_type_id: Optional[int] = Field(default=None, ge=1)
    vehicle: str = Field(default="", max_length=64)
    vehicle_variant: str = Field(default="", max_length=128)
    trip_type: str = Field(min_length=1, max_length=64)
    passengers: int = Field(ge=1, le=100)
    pickup: str = Field(min_length=1, max_length=512)
    destination: str = Field(min_length=1, max_length=512)
    departure_date: date
    departure_time: str = Field(min_length=1, max_length=16)
    return_date: date | None = None
    name: str = Field(min_length=1, max_length=255)
    phone: str = Field(min_length=7, max_length=64)
    email: EmailStr
    gender: str = Field(default="", max_length=16)
    has_gst: bool = False
    gst_number: str = Field(default="", max_length=32)
    use_pickup_billing: bool = True
    estimated_fare: Decimal | None = None
    notes: str = ""

    @model_validator(mode="after")
    def require_vehicle_ref(self) -> "HireRequestCreate":
        if self.vehicle_type_id is None and (
            not self.vehicle.strip() or not self.vehicle_variant.strip()
        ):
            raise ValueError(
                "Provide vehicle_type_id or both vehicle and vehicle_variant"
            )
        return self


class HireRequestOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    vehicle_type_id: int | None = None
    vehicle: str
    vehicle_variant: str
    trip_type: str
    passengers: int
    pickup: str
    destination: str
    departure_date: date
    departure_time: str
    return_date: date | None
    name: str
    phone: str
    email: EmailStr
    gender: str
    has_gst: bool
    gst_number: str
    use_pickup_billing: bool
    estimated_fare: Decimal | None
    notes: str
    status: str
    staff_notes: str = ""
    created_at: datetime
    updated_at: datetime
