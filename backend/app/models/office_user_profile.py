from __future__ import annotations

from datetime import datetime
from typing import Optional

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class OfficeUserProfile(Base):
    """Office ERP User Master profile (module access). Optional link to login user."""

    __tablename__ = "office_user_profiles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    # MASTER | EXECUTIVE | USER
    role: Mapped[str] = mapped_column(String(32), nullable=False, default="USER", index=True)
    billing_location: Mapped[str] = mapped_column(String(128), nullable=False, default="")
    mobile: Mapped[str] = mapped_column(String(64), nullable=False, default="")
    # Hashed office credential (not site login). Empty if unset.
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    # USER | CLIENT | Vendor | ""
    category: Mapped[str] = mapped_column(String(64), nullable=False, default="")
    connected_account: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    access: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    has_password: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    user_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )
