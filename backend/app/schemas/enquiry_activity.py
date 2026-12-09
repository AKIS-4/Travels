from datetime import datetime

from pydantic import BaseModel, Field


class EnquiryActivityOut(BaseModel):
    id: int
    action: str
    actor_user_id: int | None = None
    actor_name: str
    follow_up_text: str | None = None
    status_snapshot: str | None = None
    created_at: datetime


class EnquiryActivityReport(BaseModel):
    follow_up: str = ""
    handler_name: str | None = None
    handler_action: str | None = None
    handler_at: datetime | None = None
    last_viewed_by: str | None = None
    last_viewed_at: datetime | None = None
    activities: list[EnquiryActivityOut] = Field(default_factory=list)


class FollowUpIn(BaseModel):
    text: str = Field(default="", max_length=8000)
