from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, model_validator


class TicketRequestCreate(BaseModel):
    mode: str = Field(pattern="^(train|bus)$")
    from_city: str = Field(min_length=1, max_length=255)
    to_city: str = Field(min_length=1, max_length=255)
    journey_date: date
    class_or_type: str = Field(default="", max_length=64)
    passengers: int = Field(ge=1, le=20)
    train_number: str = Field(default="", max_length=32)
    train_name: str = Field(default="", max_length=255)
    boarding_at: str = Field(default="", max_length=255)
    name: str = Field(min_length=1, max_length=255)
    phone: str = Field(min_length=7, max_length=64)
    email: EmailStr
    notes: str = ""

    @model_validator(mode="after")
    def require_bus_boarding(self) -> "TicketRequestCreate":
        self.boarding_at = (self.boarding_at or "").strip()
        if self.mode == "bus" and not self.boarding_at:
            raise ValueError("boarding_at is required for bus requests")
        return self


class TicketRequestOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    mode: str
    from_city: str
    to_city: str
    journey_date: date
    class_or_type: str
    passengers: int
    train_number: str
    train_name: str
    boarding_at: str
    name: str
    phone: str
    email: EmailStr
    notes: str
    status: str
    staff_notes: str
    created_at: datetime
    updated_at: datetime
