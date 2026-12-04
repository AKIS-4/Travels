from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


def _cfg() -> ConfigDict:
    return ConfigDict(from_attributes=True, populate_by_name=True)


DEFAULT_ACCESS = {
    "masters": False,
    "onCall": False,
    "expenses": False,
    "payroll": False,
    "finance": False,
    "mis": False,
    "billing": False,
}


class OfficeUserAccess(BaseModel):
    model_config = _cfg()
    masters: bool = False
    onCall: bool = False
    expenses: bool = False
    payroll: bool = False
    finance: bool = False
    mis: bool = False
    billing: bool = False


class OfficeUserIn(BaseModel):
    model_config = _cfg()
    userName: str = Field(min_length=1, max_length=255, alias="user_name")
    role: str = Field(default="USER", pattern="^(MASTER|EXECUTIVE|USER)$")
    billingLocation: str = Field(default="", alias="billing_location")
    mobile: str = ""
    password: str = ""
    category: str = ""
    access: OfficeUserAccess = Field(default_factory=OfficeUserAccess)
    connectedAccount: str = Field(default="", alias="connected_account")
    userId: Optional[int] = Field(default=None, alias="user_id")


class OfficeUserOut(BaseModel):
    model_config = _cfg()
    id: int
    userName: str
    role: str
    billingLocation: str
    mobile: str
    password: str = ""  # never returned; always blank for FE compat
    category: str
    access: OfficeUserAccess
    connectedAccount: str
    userId: Optional[int] = None
    hasPassword: bool = False
