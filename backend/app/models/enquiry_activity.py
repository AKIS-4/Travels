from datetime import datetime
from typing import Optional

from sqlalchemy import DateTime, ForeignKey, Index, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class EnquiryActivity(Base):
    """Who viewed, updated, or wrote a follow-up on any staff enquiry."""

    __tablename__ = "enquiry_activities"
    __table_args__ = (
        Index("ix_enquiry_activities_enquiry", "enquiry_type", "enquiry_id"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    enquiry_type: Mapped[str] = mapped_column(String(32), nullable=False)
    enquiry_id: Mapped[int] = mapped_column(Integer, nullable=False)
    # viewed | updated | follow_up
    action: Mapped[str] = mapped_column(String(32), nullable=False)
    actor_user_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    actor_name: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    follow_up_text: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status_snapshot: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
