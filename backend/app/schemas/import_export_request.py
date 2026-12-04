from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ImportExportRequestCreate(BaseModel):
    direction: str = Field(default="export", max_length=32)
    from_city: str = Field(min_length=1, max_length=255)
    to_city: str = Field(min_length=1, max_length=255)
    goods_type: str = Field(min_length=1, max_length=255)
    approx_weight: str = Field(default="", max_length=128)
    preferred_date: date | None = None
    name: str = Field(min_length=1, max_length=255)
    phone: str = Field(min_length=7, max_length=64)
    email: EmailStr
    notes: str = ""


class ImportExportRequestOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    direction: str
    from_city: str
    to_city: str
    goods_type: str
    approx_weight: str
    preferred_date: date | None
    name: str
    phone: str
    email: EmailStr
    notes: str
    status: str
    staff_notes: str
    created_at: datetime
    updated_at: datetime
