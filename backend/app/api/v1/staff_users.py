"""Owner-only user role management."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_owner_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.staff_user import StaffUserOut, UserRoleUpdate

router = APIRouter(prefix="/staff/users", tags=["staff-users"])

ALLOWED_ROLES = {"customer", "staff", "owner"}


def _owner_count(db: Session) -> int:
    return db.query(User).filter(User.role == "owner").count()


@router.get("", response_model=list[StaffUserOut])
def list_desk_users(
    db: Session = Depends(get_db),
    _: User = Depends(get_owner_user),
    role: str | None = Query(default=None, description="Filter: staff, owner, or all desk"),
) -> list[User]:
    query = db.query(User)
    if role == "staff":
        query = query.filter(User.role == "staff")
    elif role == "owner":
        query = query.filter(User.role == "owner")
    elif role == "customer":
        query = query.filter(User.role == "customer")
    else:
        # Default: desk accounts (staff + owner)
        query = query.filter(User.role.in_(["staff", "owner"]))
    return query.order_by(User.role.desc(), User.created_at.asc()).all()


@router.get("/lookup", response_model=StaffUserOut)
def lookup_user(
    db: Session = Depends(get_db),
    _: User = Depends(get_owner_user),
    email: str = Query(min_length=3),
) -> User:
    needle = email.lower().strip()
    user = db.query(User).filter(User.email == needle).first()
    if user is None:
        # soft contains match as fallback
        matches = (
            db.query(User)
            .filter(User.email.ilike(f"%{needle}%"))
            .order_by(User.created_at.desc())
            .limit(5)
            .all()
        )
        if len(matches) == 1:
            return matches[0]
        if not matches:
            raise HTTPException(status_code=404, detail="No user found with that email")
        raise HTTPException(
            status_code=400,
            detail="Multiple users match — enter the full email address",
        )
    return user


@router.patch("/{user_id}/role", response_model=StaffUserOut)
def update_user_role(
    user_id: int,
    payload: UserRoleUpdate,
    db: Session = Depends(get_db),
    current_owner: User = Depends(get_owner_user),
) -> User:
    if payload.role not in ALLOWED_ROLES:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Role must be customer, staff, or owner",
        )

    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")

    if user.role == "owner" and payload.role != "owner":
        if _owner_count(db) <= 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot demote the last owner",
            )
        if user.id == current_owner.id and _owner_count(db) <= 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot demote yourself as the last owner",
            )

    user.role = payload.role
    db.commit()
    db.refresh(user)
    return user
