from fastapi import APIRouter, Depends, File, Form, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.branch_scope import BranchScope, get_branch_scope
from app.core.exceptions import PermissionDeniedError
from app.core.permissions import Action, require_permission
from app.db.session import get_db
from app.models.document import Document
from app.schemas.common import StatusResponse
from app.schemas.document import DocumentResponse
from app.services.document_service import document_service

router = APIRouter(prefix="/documents", tags=["Documents"])


@router.post("", response_model=DocumentResponse)
def upload_document(
    file: UploadFile = File(...),
    owner_type: str = Form(...),
    owner_id: int = Form(...),
    kind: str = Form(...),
    visibility: str = Form("internal"),
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_permission("documents", Action.CREATE)),
    db: Session = Depends(get_db),
):
    if owner_id > 0:
        probe = Document(owner_type=owner_type, owner_id=owner_id, uploaded_by=int(current_user["sub"]))
        owner_bid = document_service.resolve_owner_branch_id(db, probe)
        if owner_bid is not None:
            scope.ensure_access(owner_bid)
        elif not scope.is_global:
            raise PermissionDeniedError(message_key="branch_access_denied")

    return document_service.upload_document(
        db=db,
        upload_file=file,
        owner_type=owner_type,
        owner_id=owner_id,
        kind=kind,
        uploaded_by=int(current_user["sub"]),
        visibility=visibility,
    )


@router.get("/{id}/download")
def download_document(
    id: int,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_permission("documents", Action.VIEW)),
    db: Session = Depends(get_db),
):
    doc, file_path = document_service.get_document_for_download(db, id)
    document_service.ensure_document_access(db, doc, scope, current_user)
    return FileResponse(
        path=file_path,
        filename=doc.original_name,
        media_type=doc.mime_type,
        headers={"X-Content-Type-Options": "nosniff"},
    )


@router.delete("/{id}", response_model=StatusResponse)
def delete_document(
    id: int,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_permission("documents", Action.DELETE_ARCHIVE)),
    db: Session = Depends(get_db),
):
    doc, _ = document_service.get_document_for_download(db, id)
    document_service.ensure_document_access(db, doc, scope, current_user)
    document_service.delete_document(db, id, actor_id=int(current_user["sub"]))
    return StatusResponse(code="SUCCESS", message="Document archived successfully.")

