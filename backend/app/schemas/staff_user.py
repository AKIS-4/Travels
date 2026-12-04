from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict

UserRole = Literal["customer", "staff", "owner"]


class StaffUserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    # Plain str so reserved/special domains already in DB (e.g. *.local) still serialize
    email: str
    role: str
    created_at: datetime


class UserRoleUpdate(BaseModel):
    role: UserRole


class UserLookupQuery(BaseModel):
    email: str | None = None
