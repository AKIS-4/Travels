from fastapi import APIRouter, Depends, HTTPException, status
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token as google_id_token
from sqlalchemy.orm import Session

from app.api.deps import employee_grant, get_current_user, get_staff_user
from app.core.config import get_settings
from app.core.security import create_access_token, hash_password, verify_password
from app.db.session import get_db
from app.models.user import User
from app.schemas.auth import (
    AuthResponse,
    GoogleAuthIn,
    ProfileOut,
    ProfileUpdate,
    SignInIn,
    SignUpIn,
    UserOut,
)
from app.schemas.office_masters import date_to_str, parse_optional_date

router = APIRouter(prefix="/auth", tags=["auth"])


def _user_out(db: Session, user: User) -> UserOut:
    grant = employee_grant(db, user)
    return UserOut(
        id=user.id,
        name=user.name,
        email=user.email,
        created_at=user.created_at,
        backoffice_level=grant.backoffice_level if grant else None,
    )


@router.post("/signup", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def signup(payload: SignUpIn, db: Session = Depends(get_db)) -> AuthResponse:
    email = payload.email.lower().strip()
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        )

    user = User(
        name=payload.name.strip(),
        email=email,
        password_hash=hash_password(payload.password),
        auth_provider="password",
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(subject=str(user.id))
    return AuthResponse(access_token=token, user=_user_out(db, user))


@router.post("/signin", response_model=AuthResponse)
def signin(payload: SignInIn, db: Session = Depends(get_db)) -> AuthResponse:
    email = payload.email.lower().strip()
    user = db.query(User).filter(User.email == email).first()
    if (
        user is None
        or not user.password_hash
        or not verify_password(payload.password, user.password_hash)
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=(
                "Invalid email or password"
                if user is None or user.password_hash
                else "This account uses Google Sign-In. Continue with Google."
            ),
        )

    token = create_access_token(subject=str(user.id))
    return AuthResponse(access_token=token, user=_user_out(db, user))


@router.post("/google", response_model=AuthResponse)
def google_auth(payload: GoogleAuthIn, db: Session = Depends(get_db)) -> AuthResponse:
    settings = get_settings()
    client_id = (settings.google_client_id or "").strip()
    if not client_id:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Google Sign-In is not configured",
        )
    try:
        info = google_id_token.verify_oauth2_token(
            payload.idToken,
            google_requests.Request(),
            client_id,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google sign-in token",
        ) from exc

    if info.get("iss") not in {"accounts.google.com", "https://accounts.google.com"}:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google token issuer",
        )
    if not info.get("email_verified", False):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Google email is not verified",
        )

    email = str(info.get("email") or "").lower().strip()
    sub = str(info.get("sub") or "").strip()
    name = (str(info.get("name") or "").strip() or email.split("@")[0])[:255]
    if not email or not sub:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Google account is missing email",
        )

    user = db.query(User).filter(User.google_sub == sub).first()
    if user is None:
        user = db.query(User).filter(User.email == email).first()
    if user is None:
        user = User(
            name=name,
            email=email,
            password_hash=None,
            auth_provider="google",
            google_sub=sub,
        )
        db.add(user)
    else:
        if not (user.name or "").strip():
            user.name = name
        user.google_sub = sub
        if user.auth_provider != "google" and not user.password_hash:
            user.auth_provider = "google"
        elif user.auth_provider == "password" and user.password_hash:
            # Existing password account — link Google for future sign-in.
            user.google_sub = sub
    db.commit()
    db.refresh(user)

    token = create_access_token(subject=str(user.id))
    return AuthResponse(access_token=token, user=_user_out(db, user))


@router.get("/me", response_model=UserOut)
def me(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserOut:
    return _user_out(db, current_user)


@router.patch("/me", response_model=UserOut)
def update_me(
    payload: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_staff_user),
) -> UserOut:
    _apply_profile(db, current_user, payload)
    db.commit()
    db.refresh(current_user)
    return _user_out(db, current_user)


def _profile_out(db: Session, user: User) -> ProfileOut:
    grant = employee_grant(db, user)
    return ProfileOut(
        id=user.id,
        name=user.name,
        email=user.email,
        created_at=user.created_at,
        backoffice_level=grant.backoffice_level if grant else None,
        employee_id=grant.id if grant else None,
        employee_role=grant.role if grant else None,
        mobile=grant.mobile if grant else "",
        address=grant.address if grant else "",
        employer=grant.employer if grant else "",
        license_number=grant.license_number if grant else "",
        license_exp_date=date_to_str(grant.license_exp_date) if grant else "",
        batch_no=grant.batch_no if grant else "",
        aadhar_no=grant.aadhar_no if grant else "",
        date_of_birth=date_to_str(grant.date_of_birth) if grant else "",
    )


def _apply_profile(db: Session, user: User, payload: ProfileUpdate) -> None:
    name = payload.name.strip()
    user.name = name
    grant = employee_grant(db, user)
    if grant is None:
        return
    grant.name = name
    grant.mobile = (payload.mobile or "").strip()
    grant.address = (payload.address or "").strip()
    grant.date_of_birth = parse_optional_date(payload.date_of_birth)


@router.get("/profile", response_model=ProfileOut)
def get_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_staff_user),
) -> ProfileOut:
    return _profile_out(db, current_user)


@router.patch("/profile", response_model=ProfileOut)
def update_profile(
    payload: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_staff_user),
) -> ProfileOut:
    _apply_profile(db, current_user, payload)
    db.commit()
    db.refresh(current_user)
    return _profile_out(db, current_user)
