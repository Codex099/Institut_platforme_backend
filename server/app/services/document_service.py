import io
import os
from typing import BinaryIO, Optional, Tuple
from fastapi import UploadFile
from PIL import Image
from sqlalchemy.orm import Session

from app.core.branch_scope import BranchScope
from app.core.config import settings
from app.core.exceptions import BadRequestError, NotFoundError, PermissionDeniedError
from app.models.document import Document
from app.services.audit_service import audit_service
from app.services.storage_service import storage_service

ALLOWED_MIME_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-excel",
}


class DocumentService:
    @staticmethod
    def validate_file(upload: UploadFile) -> Tuple[str, str]:
        """Validate file by magic bytes and return (safe_mime_type, safe_extension)."""
        if upload.content_type not in ALLOWED_MIME_TYPES:
            raise BadRequestError(
                message_key="validation_error",
                details=f"Unsupported file type '{upload.content_type}'. Allowed types: PDF, Images, Excel.",
            )
        max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
        upload.file.seek(0)
        raw = upload.file.read(max_bytes + 1)
        upload.file.seek(0)
        if not raw:
            raise BadRequestError(message_key="validation_error", details="Empty file.")
        if len(raw) > max_bytes:
            raise BadRequestError(
                message_key="validation_error",
                details=f"File exceeds maximum allowed size of {settings.MAX_UPLOAD_SIZE_MB}MB.",
            )

        if raw.startswith(b"%PDF-"):
            return "application/pdf", ".pdf"
        if raw.startswith(b"\x89PNG\r\n\x1a\n") or raw.startswith(b"\xff\xd8\xff") or (raw[:4] == b"RIFF" and raw[8:12] == b"WEBP"):
            try:
                with Image.open(io.BytesIO(raw)) as img:
                    fmt = (img.format or "").upper()
                    img.verify()
                if fmt == "PNG":
                    return "image/png", ".png"
                if fmt in ("JPEG", "JPG"):
                    return "image/jpeg", ".jpg"
                if fmt == "WEBP":
                    return "image/webp", ".webp"
            except Exception:
                pass
        if raw.startswith(b"PK\x03\x04") and upload.content_type == "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
            return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ".xlsx"
        if raw.startswith(b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1") and upload.content_type == "application/vnd.ms-excel":
            return "application/vnd.ms-excel", ".xls"

        raise BadRequestError(
            message_key="validation_error",
            details="File content does not match an allowed format (JPG, PNG, WEBP, PDF, Excel).",
        )

    @classmethod
    def upload_document(
        cls,
        db: Session,
        upload_file: UploadFile,
        owner_type: str,
        owner_id: int,
        kind: str,
        uploaded_by: Optional[int] = None,
        visibility: str = "internal",
    ) -> Document:
        safe_mime, safe_ext = cls.validate_file(upload_file)

        # Check size
        upload_file.file.seek(0, os.SEEK_END)
        file_size = upload_file.file.tell()
        upload_file.file.seek(0)

        max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
        if file_size > max_bytes:
            raise BadRequestError(
                message_key="validation_error",
                details=f"File exceeds maximum allowed size of {settings.MAX_UPLOAD_SIZE_MB}MB.",
            )

        file_key = storage_service.save_file(
            file_obj=upload_file.file,
            filename=f"upload{safe_ext}",
            mime_type=safe_mime,
        )

        doc = Document(
            owner_type=owner_type,
            owner_id=owner_id,
            kind=kind,
            file_key=file_key,
            original_name=upload_file.filename or f"uploaded_file{safe_ext}",
            mime_type=safe_mime,
            file_size=file_size,
            uploaded_by=uploaded_by,
            visibility=visibility,
        )
        db.add(doc)
        db.flush()

        audit_service.log(
            db=db,
            action="upload_document",
            entity="Document",
            entity_id=doc.id,
            user_id=uploaded_by,
            after_json={"file_key": file_key, "owner_type": owner_type, "owner_id": owner_id},
        )

        db.commit()
        db.refresh(doc)
        return doc

    @staticmethod
    def get_document_for_download(db: Session, document_id: int) -> tuple[Document, str]:
        doc = db.query(Document).filter(Document.id == document_id, Document.is_archived.is_(False)).first()
        if not doc:
            raise NotFoundError(message_key="resource_not_found")
        file_path = storage_service.get_file_path(doc.file_key)
        return doc, file_path

    @staticmethod
    def delete_document(db: Session, document_id: int, actor_id: Optional[int] = None) -> None:
        doc = db.query(Document).filter(Document.id == document_id).first()
        if not doc:
            raise NotFoundError(message_key="resource_not_found")

        doc.is_archived = True
        audit_service.log(
            db=db,
            action="archive_document",
            entity="Document",
            entity_id=doc.id,
            user_id=actor_id,
        )
        db.commit()

    @staticmethod
    def resolve_owner_branch_id(db: Session, doc: Document) -> Optional[int]:
        """Resolve owning branch_id for a Document record."""
        from sqlalchemy import text
        from app.models.enrollment import Enrollment
        from app.models.expense import Expense
        from app.models.payment import Payment
        from app.models.student import Student
        from app.models.user import User

        otype = (doc.owner_type or "").lower()
        oid = doc.owner_id or 0
        if otype == "student" and oid > 0:
            st = db.query(Student).filter(Student.id == oid).first()
            if st:
                return st.branch_id
        elif otype == "enrollment" and oid > 0:
            enr = db.query(Enrollment).filter(Enrollment.id == oid).first()
            if enr:
                return enr.branch_id
            bid = db.execute(
                text("SELECT branch_id FROM branch_enrollments WHERE id = :oid"),
                {"oid": oid},
            ).scalar()
            if bid is not None:
                return int(bid)
        elif otype == "expense" and oid > 0:
            exp = db.query(Expense).filter(Expense.id == oid).first()
            if exp:
                return exp.branch_id
        elif otype == "payment" and oid > 0:
            pay = db.query(Payment).filter(Payment.id == oid).first()
            if pay and pay.enrollment:
                return pay.enrollment.branch_id
        if doc.uploaded_by:
            u = db.query(User).filter(User.id == doc.uploaded_by).first()
            if u and u.branch_id is not None:
                return u.branch_id
        return None

    @classmethod
    def ensure_document_access(
        cls,
        db: Session,
        doc: Document,
        scope: BranchScope,
        current_user: dict,
    ) -> None:
        """Enforce ownership (for students/parents) and branch isolation (for staff)."""
        role = current_user.get("role")
        uid = int(current_user["sub"])
        if role == "super_admin":
            return

        if role in ("student", "parent"):
            from app.models.enrollment import Enrollment
            from app.models.student import Student

            if doc.uploaded_by == uid:
                return
            if doc.owner_type == "student" and doc.owner_id > 0:
                st = db.query(Student).filter(Student.id == doc.owner_id).first()
                if st and st.user_id == uid:
                    return
            if doc.owner_type == "enrollment" and doc.owner_id > 0:
                enr = db.query(Enrollment).filter(Enrollment.id == doc.owner_id).first()
                if enr and enr.student and enr.student.user_id == uid:
                    return
            raise PermissionDeniedError(message_key="permission_denied")

        owner_branch_id = cls.resolve_owner_branch_id(db, doc)
        if owner_branch_id is not None:
            scope.ensure_access(owner_branch_id)
            return

        if doc.uploaded_by == uid:
            return
        raise PermissionDeniedError(message_key="branch_access_denied")


document_service = DocumentService()

