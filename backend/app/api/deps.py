from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.security import decode_access_token
from app.db.session import get_db
from app.models.office_masters import Employee
from app.models.user import User

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_id = decode_access_token(credentials.credentials)
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = db.query(User).filter(User.id == int(user_id)).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user


def employee_grant(db: Session, user: User) -> Employee | None:
    return (
        db.query(Employee)
        .filter(
            Employee.user_id == user.id,
            Employee.role == "STAFF",
            Employee.backoffice_level.in_(("master", "owner")),
        )
        .first()
    )


def get_staff_user(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> User:
    grant = employee_grant(db, current_user)
    if grant is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Backoffice access required",
        )
    return current_user


def get_owner_user(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> User:
    grant = employee_grant(db, current_user)
    if grant is None or grant.backoffice_level != "owner":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Owner access required",
        )
    return current_user
