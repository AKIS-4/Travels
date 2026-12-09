"""Owner grants backoffice access to staff employees."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.api.deps import get_owner_user
from app.db.session import get_db
from app.models.office_masters import Employee
from app.models.user import User

router = APIRouter(prefix="/office/backoffice-access", tags=["backoffice-access"])

LEVELS = {"master", "owner"}


class BackofficeAccessOut(BaseModel):
    id: int
    name: str
    mobile: str
    email: str = ""
    backofficeLevel: str


class BackofficeCandidateOut(BaseModel):
    id: int
    name: str
    mobile: str
    email: str = ""


class BackofficeAccessCreate(BaseModel):
    employeeId: int = Field(alias="employee_id")
    backofficeLevel: str = Field(alias="backoffice_level")

    model_config = {"populate_by_name": True}


class BackofficeAccessUpdate(BaseModel):
    backofficeLevel: str = Field(alias="backoffice_level")

    model_config = {"populate_by_name": True}


def _out(row: Employee) -> BackofficeAccessOut:
    return BackofficeAccessOut(
        id=row.id,
        name=row.name,
        mobile=row.mobile or "",
        email=(row.email or "").strip(),
        backofficeLevel=row.backoffice_level or "",
    )


def _owner_count(db: Session) -> int:
    return (
        db.query(Employee)
        .filter(Employee.backoffice_level == "owner")
        .count()
    )


def _login_user(db: Session, employee: Employee) -> User:
    email = (employee.email or "").strip().lower()
    if not email:
        raise HTTPException(
            status_code=400,
            detail="Add an email on this employee before granting access",
        )
    user = db.query(User).filter(User.email == email).first()
    if user is None:
        raise HTTPException(
            status_code=400,
            detail="No login exists for this email yet. They must sign up on the public site first",
        )
    taken = db.query(Employee).filter(Employee.user_id == user.id).first()
    if taken is not None and taken.id != employee.id:
        raise HTTPException(
            status_code=409,
            detail="That email is already linked to another employee",
        )
    return user


@router.get("", response_model=list[BackofficeAccessOut])
def list_backoffice_access(
    db: Session = Depends(get_db),
    _: User = Depends(get_owner_user),
) -> list[BackofficeAccessOut]:
    rows = (
        db.query(Employee)
        .filter(Employee.role == "STAFF", Employee.backoffice_level.in_(tuple(LEVELS)))
        .order_by(Employee.name.asc())
        .all()
    )
    return [_out(row) for row in rows]


@router.get("/candidates", response_model=list[BackofficeCandidateOut])
def list_candidates(
    db: Session = Depends(get_db),
    _: User = Depends(get_owner_user),
) -> list[BackofficeCandidateOut]:
    rows = (
        db.query(Employee)
        .filter(Employee.role == "STAFF", Employee.backoffice_level.is_(None))
        .order_by(Employee.name.asc())
        .all()
    )
    return [
        BackofficeCandidateOut(
            id=row.id,
            name=row.name,
            mobile=row.mobile or "",
            email=(row.email or "").strip(),
        )
        for row in rows
    ]


@router.post("", response_model=BackofficeAccessOut, status_code=status.HTTP_201_CREATED)
def grant_backoffice_access(
    payload: BackofficeAccessCreate,
    db: Session = Depends(get_db),
    _: User = Depends(get_owner_user),
) -> BackofficeAccessOut:
    level = payload.backofficeLevel.strip().lower()
    if level not in LEVELS:
        raise HTTPException(status_code=422, detail="Level must be master or owner")
    employee = db.query(Employee).filter(Employee.id == payload.employeeId).first()
    if employee is None or employee.role != "STAFF":
        raise HTTPException(status_code=404, detail="Staff employee not found")
    if employee.backoffice_level:
        raise HTTPException(status_code=409, detail="This employee already has access")

    user = _login_user(db, employee)
    user.name = employee.name
    employee.user_id = user.id
    employee.backoffice_level = level
    db.commit()
    db.refresh(employee)
    return _out(employee)


@router.patch("/{employee_id}", response_model=BackofficeAccessOut)
def update_backoffice_access(
    employee_id: int,
    payload: BackofficeAccessUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_owner_user),
) -> BackofficeAccessOut:
    raw = payload.backofficeLevel.strip().lower()
    none_values = {"", "none", "no_access", "no-access"}
    if raw not in LEVELS and raw not in none_values:
        raise HTTPException(
            status_code=422,
            detail="Level must be master, owner, or none",
        )
    level = None if raw in none_values else raw
    employee = db.query(Employee).filter(Employee.id == employee_id).first()
    if employee is None or employee.role != "STAFF" or not employee.backoffice_level:
        raise HTTPException(status_code=404, detail="Access entry not found")
    if (
        employee.backoffice_level == "owner"
        and level != "owner"
        and _owner_count(db) <= 1
    ):
        raise HTTPException(
            status_code=400,
            detail="Cannot remove or demote the last owner",
        )
    employee.backoffice_level = level
    db.commit()
    db.refresh(employee)
    return _out(employee)
