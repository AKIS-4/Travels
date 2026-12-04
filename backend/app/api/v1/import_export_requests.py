from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.import_export_request import ImportExportRequest
from app.models.user import User
from app.schemas.import_export_request import (
    ImportExportRequestCreate,
    ImportExportRequestOut,
)
from app.core.config import get_settings
from app.services.whatsapp import notify_template

router = APIRouter(prefix="/import-export-requests", tags=["import-export-requests"])


@router.post("", response_model=ImportExportRequestOut, status_code=status.HTTP_201_CREATED)
def create_import_export_request(
    payload: ImportExportRequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ImportExportRequest:
    request = ImportExportRequest(
        user_id=current_user.id,
        direction=payload.direction.strip().lower() or "export",
        from_city=payload.from_city.strip(),
        to_city=payload.to_city.strip(),
        goods_type=payload.goods_type.strip(),
        approx_weight=payload.approx_weight.strip(),
        preferred_date=payload.preferred_date,
        name=payload.name.strip(),
        phone=payload.phone.strip(),
        email=str(payload.email).lower().strip(),
        notes=payload.notes or "",
        status="pending",
    )
    db.add(request)
    db.commit()
    db.refresh(request)
    notify_template(
        get_settings().whatsapp_template_cargo,
        [
            f"New import/export enquiry #{request.id}",
            (
                f"{request.direction.capitalize()} · "
                f"{request.from_city} to {request.to_city} · "
                f"{request.goods_type}"
            ),
            (
                f"Weight {request.approx_weight or 'None'} · "
                f"Date {request.preferred_date or 'None'}"
            ),
            request.name,
            f"{request.phone} · {request.email}",
            request.notes or "None",
        ],
    )
    return request


@router.get("/me", response_model=list[ImportExportRequestOut])
def list_my_import_export_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[ImportExportRequest]:
    return (
        db.query(ImportExportRequest)
        .filter(ImportExportRequest.user_id == current_user.id)
        .order_by(ImportExportRequest.created_at.desc())
        .all()
    )
