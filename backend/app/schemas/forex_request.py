from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ForexRequestCreate(BaseModel):
    from_currency: str = Field(min_length=3, max_length=16)
    to_currency: str = Field(min_length=3, max_length=16)
    amount: Decimal = Field(gt=0)
    purpose: str = Field(default="Travel", max_length=128)
    name: str = Field(min_length=1, max_length=255)
    phone: str = Field(min_length=7, max_length=64)
    email: EmailStr
    notes: str = ""


class ForexRequestOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    from_currency: str
    to_currency: str
    amount: Decimal
    purpose: str
    name: str
    phone: str
    email: EmailStr
    notes: str
    status: str
    staff_notes: str
    created_at: datetime
    updated_at: datetime
