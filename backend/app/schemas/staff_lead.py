from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field

LeadType = Literal["ticket", "rental", "forex", "import_export", "tour"]


class StaffLeadOut(BaseModel):
    id: int
    type: LeadType
    ref: str
    customer: str
    phone: str
    email: str
    summary: str
    status: str
    staff_notes: str = ""
    created_at: datetime


class StaffLeadDetailOut(StaffLeadOut):
    """List fields plus full request payload for the detail page."""

    details: dict[str, Any] = Field(default_factory=dict)
    updated_at: datetime | None = None


class StaffLeadUpdate(BaseModel):
    status: str = Field(min_length=1, max_length=32)
    staff_notes: str | None = None


class StaffLeadStats(BaseModel):
    total: int
    pending: int
    ticket: int
    rental: int
    forex: int
    import_export: int
    tour: int
