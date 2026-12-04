from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_staff_user
from app.core.security import hash_password
from app.db.session import get_db
from app.models.office_user_profile import OfficeUserProfile
from app.models.user import User
from app.schemas.office_user_profile import (
    DEFAULT_ACCESS,
    OfficeUserAccess,
    OfficeUserIn,
    OfficeUserOut,
)

router = APIRouter(prefix="/office", tags=["office-users"])


def _normalize_access(raw: dict | None) -> dict:
    base = dict(DEFAULT_ACCESS)
    if isinstance(raw, dict):
        for key in DEFAULT_ACCESS:
            if key in raw:
                base[key] = bool(raw[key])
    return base


def _out(row: OfficeUserProfile) -> OfficeUserOut:
    return OfficeUserOut(
        id=row.id,
        userName=row.user_name,
        role=row.role,
        billingLocation=row.billing_location,
        mobile=row.mobile,
        password="",
        category=row.category or "",
        access=OfficeUserAccess.model_validate(_normalize_access(row.access)),
        connectedAccount=row.connected_account,
        userId=row.user_id,
        hasPassword=bool(row.has_password),
    )


def _apply(row: OfficeUserProfile, payload: OfficeUserIn, *, is_create: bool) -> None:
    row.user_name = payload.userName.strip()
    row.role = payload.role
    row.billing_location = payload.billingLocation
    row.mobile = payload.mobile
    row.category = payload.category or ""
    row.connected_account = payload.connectedAccount
    row.access = payload.access.model_dump()
    row.user_id = payload.userId
    pwd = (payload.password or "").strip()
    if pwd:
        row.password_hash = hash_password(pwd)
        row.has_password = True
    elif is_create:
        row.password_hash = ""
        row.has_password = False


@router.get("/office-users", response_model=list[OfficeUserOut])
def list_office_users(
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> list[OfficeUserOut]:
    rows = db.query(OfficeUserProfile).order_by(OfficeUserProfile.id.asc()).all()
    return [_out(r) for r in rows]


@router.post(
    "/office-users",
    response_model=OfficeUserOut,
    status_code=status.HTTP_201_CREATED,
)
def create_office_user(
    payload: OfficeUserIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> OfficeUserOut:
    if payload.userId is not None:
        linked = db.query(User).filter(User.id == payload.userId).first()
        if not linked:
            raise HTTPException(status_code=400, detail="Linked user not found")
    row = OfficeUserProfile()
    _apply(row, payload, is_create=True)
    db.add(row)
    db.commit()
    db.refresh(row)
    return _out(row)


@router.get("/office-users/{item_id}", response_model=OfficeUserOut)
def get_office_user(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> OfficeUserOut:
    row = db.query(OfficeUserProfile).filter(OfficeUserProfile.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Office user not found")
    return _out(row)


@router.put("/office-users/{item_id}", response_model=OfficeUserOut)
def update_office_user(
    item_id: int,
    payload: OfficeUserIn,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> OfficeUserOut:
    row = db.query(OfficeUserProfile).filter(OfficeUserProfile.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Office user not found")
    if payload.userId is not None:
        linked = db.query(User).filter(User.id == payload.userId).first()
        if not linked:
            raise HTTPException(status_code=400, detail="Linked user not found")
    _apply(row, payload, is_create=False)
    db.commit()
    db.refresh(row)
    return _out(row)


@router.delete("/office-users/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_office_user(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_staff_user),
) -> Response:
    row = db.query(OfficeUserProfile).filter(OfficeUserProfile.id == item_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Office user not found")
    db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
