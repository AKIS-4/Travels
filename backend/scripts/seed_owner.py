"""Create or promote a local owner account for backoffice access.

Usage (from backend/ with venv):
  python -m scripts.seed_owner
"""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.core.security import hash_password
from app.db.session import SessionLocal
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
                role="owner",
            )
            db.add(user)
            db.commit()
            print(f"Created owner: {OWNER_EMAIL} / {OWNER_PASSWORD}")
        else:
            user.role = "owner"
            user.password_hash = hash_password(OWNER_PASSWORD)
            db.commit()
            print(f"Updated existing user to owner: {OWNER_EMAIL} / {OWNER_PASSWORD}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
