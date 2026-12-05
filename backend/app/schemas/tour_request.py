from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class TourRequestCreate(BaseModel):
    destination: str = Field(min_length=1, max_length=255)
    departure_city: str = Field(default="", max_length=255)
    preferred_date: date | None = None
    number_of_days: int = Field(ge=1, le=365)
    trip_type: str = Field(default="Leisure", max_length=64)
    travelers: int = Field(default=2, ge=1, le=50)
    name: str = Field(min_length=1, max_length=255)
    phone: str = Field(min_length=7, max_length=64)
    email: EmailStr
    notes: str = ""


class TourRequestOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    tour_title: str
    departure_city: str
    preferred_date: date | None
    number_of_days: int
    trip_type: str
    travelers: int
    name: str
    phone: str
    email: EmailStr
    notes: str
    status: str
    staff_notes: str
    created_at: datetime
    updated_at: datetime
