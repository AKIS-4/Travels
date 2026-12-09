"""Create or restore a local owner login plus employee grant.

Usage (from backend/ with venv):
  python -m scripts.seed_owner
"""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models.office_masters import Employee
from app.models.user import User

OWNER_EMAIL = "owner@voya.example.com"
OWNER_PASSWORD = "OwnerPass1!"
OWNER_NAME = "Voya Owner"


def main() -> None:
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == OWNER_EMAIL).first()
        if user is None:
            user = User(
                name=OWNER_NAME,
                email=OWNER_EMAIL,
                password_hash=hash_password(OWNER_PASSWORD),
            )
            db.add(user)
            db.flush()
            print(f"Created login: {OWNER_EMAIL} / {OWNER_PASSWORD}")
        else:
            user.password_hash = hash_password(OWNER_PASSWORD)
            print(f"Reset login password: {OWNER_EMAIL} / {OWNER_PASSWORD}")

        employee = (
            db.query(Employee)
            .filter(Employee.email == OWNER_EMAIL)
            .first()
        )
        if employee is None:
            employee = (
                db.query(Employee).filter(Employee.user_id == user.id).first()
            )
        if employee is None:
            employee = Employee(
                name=OWNER_NAME,
                role="STAFF",
                mobile="",
                email=OWNER_EMAIL,
                address="",
                employer="",
                license_number="",
                batch_no="",
                aadhar_no="",
            )
            db.add(employee)
        employee.name = OWNER_NAME
        employee.email = OWNER_EMAIL
        employee.user_id = user.id
        employee.backoffice_level = "owner"
        db.commit()
        print(f"Owner access granted on employee id {employee.id}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
