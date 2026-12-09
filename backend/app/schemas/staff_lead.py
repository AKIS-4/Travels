from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field

from app.schemas.office_operations import OfficeBookingIn

LeadType = Literal["ticket", "rental", "forex", "tour", "group"]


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
    office_booking_id: int | None = None
    rental: dict[str, Any] | None = None


class HireBookIn(OfficeBookingIn):
    staff_notes: str | None = None


class StaffLeadUpdate(BaseModel):
    status: str = Field(min_length=1, max_length=32)
    staff_notes: str | None = None


class StaffLeadStats(BaseModel):
    total: int
    pending: int
    contacted: int = 0
    quoted: int = 0
    booked: int = 0
    closed: int = 0
    cancelled: int = 0
    ticket: int
    rental: int
    forex: int
    tour: int
    group: int = 0


class DashboardNamedCount(BaseModel):
    name: str
    value: int


class DashboardDutyDay(BaseModel):
    date: str
    duties: int
    amount: float


class DashboardAttentionItem(BaseModel):
    id: int
    type: LeadType
    customer: str
    summary: str
    status: str
    created_at: datetime


class DashboardDutyItem(BaseModel):
    id: int
    bookingNo: str
    client: str
    driver: str
    vehNo: str
    reportingTime: str
    status: str
    amount: float


class StaffDashboardOut(BaseModel):
    openPipeline: int
    pending: int
    contacted: int
    quoted: int
    bookedEnquiries: int
    cancelledEnquiries: int
    ticket: int
    rental: int
    group: int
    forex: int
    tour: int
    rentalOpen: int
    groupOpen: int
    onCallBooked: int
    onCallClosed: int
    onCallCancelled: int
    onCallAmount: float
    statusMix: list[DashboardNamedCount]
    typeMix: list[DashboardNamedCount]
    dutyTrend: list[DashboardDutyDay]
    attention: list[DashboardAttentionItem]
    todayDuties: list[DashboardDutyItem]
