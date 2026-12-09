from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class HireRequestCreate(BaseModel):
    vehicle_type_id: int = Field(ge=1)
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


class HireRequestOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int | None = None
    vehicle_type_id: int
    vehicle_make: str = ""
    vehicle_kind: str = ""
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
    created_at: datetime
    updated_at: datetime
