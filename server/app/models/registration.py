from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship
from app.db.base import Base, TimestampMixin


class FormationType(Base, TimestampMixin):
    __tablename__ = "formation_types"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(40), unique=True, nullable=False, index=True)  # languages | support
    label_ar = Column(String(120), nullable=False)
    label_fr = Column(String(120), nullable=False)
    label_en = Column(String(120), nullable=False)
    sort_order = Column(Integer, default=0, nullable=False)

    formations = relationship("Formation", back_populates="formation_type")


class Formation(Base, TimestampMixin):
    __tablename__ = "formations"

    id = Column(Integer, primary_key=True, index=True)
    type_id = Column(Integer, ForeignKey("formation_types.id", ondelete="RESTRICT"), nullable=False, index=True)
    code = Column(String(60), unique=True, nullable=False, index=True)
    name_ar = Column(String(180), nullable=False)
    name_fr = Column(String(180), nullable=False)
    name_en = Column(String(180), nullable=True)
    mode = Column(String(20), nullable=False, default="both", index=True)  # online | presentiel | both
    description_ar = Column(Text, nullable=True)
    description_fr = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    sort_order = Column(Integer, default=0, nullable=False)

    __table_args__ = (
        CheckConstraint("mode IN ('online', 'presentiel', 'both')", name="ck_formation_mode"),
    )

    formation_type = relationship("FormationType", back_populates="formations")
    branch_links = relationship("BranchFormation", back_populates="formation", cascade="all, delete-orphan")
    groups = relationship("FormationGroup", back_populates="formation", cascade="all, delete-orphan")
    price_plans = relationship("PricePlan", back_populates="formation")


class BranchFormation(Base, TimestampMixin):
    __tablename__ = "branch_formations"

    id = Column(Integer, primary_key=True, index=True)
    branch_id = Column(Integer, ForeignKey("branches.id", ondelete="CASCADE"), nullable=False, index=True)
    formation_id = Column(Integer, ForeignKey("formations.id", ondelete="CASCADE"), nullable=False, index=True)
    is_active = Column(Boolean, default=True, nullable=False)

    __table_args__ = (
        UniqueConstraint("branch_id", "formation_id", name="uq_branch_formation"),
    )

    branch = relationship("Branch")
    formation = relationship("Formation", back_populates="branch_links")


class FormationGroup(Base, TimestampMixin):
    __tablename__ = "formation_groups"

    id = Column(Integer, primary_key=True, index=True)
    formation_id = Column(Integer, ForeignKey("formations.id", ondelete="CASCADE"), nullable=False, index=True)
    branch_id = Column(Integer, ForeignKey("branches.id", ondelete="CASCADE"), nullable=True, index=True)
    mode = Column(String(20), nullable=False, default="presentiel", index=True)  # online | presentiel
    group_code = Column(String(60), nullable=False, index=True)
    name_ar = Column(String(160), nullable=False)
    name_fr = Column(String(160), nullable=True)
    schedule_ar = Column(String(200), nullable=False)
    schedule_fr = Column(String(200), nullable=True)
    teacher_name = Column(String(150), nullable=True)
    room_name = Column(String(100), nullable=True)
    capacity = Column(Integer, nullable=False, default=20)
    enrolled_count = Column(Integer, nullable=False, default=0)
    level_target = Column(String(100), nullable=True)
    is_accelerated = Column(Boolean, default=False, nullable=False, index=True)
    is_active = Column(Boolean, default=True, nullable=False)

    __table_args__ = (
        CheckConstraint("mode IN ('online', 'presentiel')", name="ck_formation_group_mode"),
        CheckConstraint("capacity > 0", name="ck_formation_group_capacity"),
        CheckConstraint("enrolled_count >= 0", name="ck_formation_group_enrolled"),
    )

    formation = relationship("Formation", back_populates="groups")
    branch = relationship("Branch")
    price_plans = relationship("PricePlan", back_populates="group")


class PricePlan(Base, TimestampMixin):
    __tablename__ = "price_plans"

    id = Column(Integer, primary_key=True, index=True)
    formation_id = Column(Integer, ForeignKey("formations.id", ondelete="CASCADE"), nullable=True, index=True)
    group_id = Column(Integer, ForeignKey("formation_groups.id", ondelete="CASCADE"), nullable=True, index=True)
    mode = Column(String(20), nullable=False, default="both", index=True)  # online | presentiel | both
    label_ar = Column(String(160), nullable=False)
    label_fr = Column(String(160), nullable=False)
    amount = Column(Numeric(12, 2), nullable=False)
    currency = Column(String(10), nullable=False, default="DZD")
    billing_period = Column(String(40), nullable=False, default="session")  # session | month | trimester | full
    is_accelerated_rate = Column(Boolean, default=False, nullable=False, index=True)
    is_active = Column(Boolean, default=True, nullable=False)

    __table_args__ = (
        CheckConstraint("mode IN ('online', 'presentiel', 'both')", name="ck_price_plan_mode"),
        CheckConstraint("amount >= 0", name="ck_price_plan_amount"),
    )

    formation = relationship("Formation", back_populates="price_plans")
    group = relationship("FormationGroup", back_populates="price_plans")


class EducationLevel(Base, TimestampMixin):
    __tablename__ = "education_levels"

    id = Column(Integer, primary_key=True, index=True)
    category = Column(String(30), nullable=False, index=True)  # primaire | moyen | secondaire | employee | other
    code = Column(String(60), unique=True, nullable=False, index=True)
    label_ar = Column(String(120), nullable=False)
    label_fr = Column(String(120), nullable=False)
    label_en = Column(String(120), nullable=False)
    requires_details = Column(Boolean, default=False, nullable=False)
    sort_order = Column(Integer, default=0, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)


class Guardian(Base, TimestampMixin):
    __tablename__ = "guardians"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    full_name = Column(String(160), nullable=False)
    relationship_type = Column("relationship", String(60), nullable=False, default="father")
    phone = Column(String(50), nullable=False)
    email = Column(String(180), nullable=True)
    national_id = Column(String(80), nullable=True)
    address = Column(String(255), nullable=True)

    student = relationship("Student")


class Registration(Base, TimestampMixin):
    __tablename__ = "registrations"

    id = Column(Integer, primary_key=True, index=True)
    draft_key = Column(String(80), unique=True, nullable=False, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="SET NULL"), nullable=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    mode = Column(String(20), nullable=False, index=True)  # online | presentiel
    branch_id = Column(Integer, ForeignKey("branches.id", ondelete="SET NULL"), nullable=True, index=True)
    status = Column(String(30), nullable=False, default="draft", index=True)
    qr_token = Column(String(128), unique=True, nullable=True, index=True)
    receipt_number = Column(String(60), unique=True, nullable=True, index=True)
    total_amount = Column(Numeric(12, 2), nullable=False, default=0)
    idempotency_key = Column(String(120), unique=True, nullable=True, index=True)
    draft_payload_json = Column(Text, nullable=True)
    confirmed_at = Column(DateTime(timezone=True), nullable=True)
    reviewed_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    review_note = Column(Text, nullable=True)
    reviewed_at = Column(DateTime(timezone=True), nullable=True)

    __table_args__ = (
        CheckConstraint("mode IN ('online', 'presentiel')", name="ck_registration_mode"),
        CheckConstraint(
            "status IN ('draft', 'pending_documents', 'pending_otp', 'confirmed', 'approved', 'rejected')",
            name="ck_registration_status",
        ),
        CheckConstraint("total_amount >= 0", name="ck_registration_total"),
    )

    student = relationship("Student")
    branch = relationship("Branch")
    items = relationship("RegistrationItem", back_populates="registration", cascade="all, delete-orphan")
    documents = relationship("RegistrationDocument", back_populates="registration", cascade="all, delete-orphan")


class RegistrationItem(Base, TimestampMixin):
    __tablename__ = "registration_items"

    id = Column(Integer, primary_key=True, index=True)
    registration_id = Column(Integer, ForeignKey("registrations.id", ondelete="CASCADE"), nullable=False, index=True)
    formation_id = Column(Integer, ForeignKey("formations.id", ondelete="RESTRICT"), nullable=False)
    group_id = Column(Integer, ForeignKey("formation_groups.id", ondelete="RESTRICT"), nullable=False)
    price_plan_id = Column(Integer, ForeignKey("price_plans.id", ondelete="SET NULL"), nullable=True)
    unit_amount = Column(Numeric(12, 2), nullable=False, default=0)
    is_accelerated = Column(Boolean, default=False, nullable=False)

    registration = relationship("Registration", back_populates="items")
    formation = relationship("Formation")
    group = relationship("FormationGroup")
    price_plan = relationship("PricePlan")


class RegistrationDocument(Base, TimestampMixin):
    __tablename__ = "registration_documents"

    id = Column(Integer, primary_key=True, index=True)
    registration_id = Column(Integer, ForeignKey("registrations.id", ondelete="CASCADE"), nullable=False, index=True)
    doc_type = Column(String(40), nullable=False, index=True)
    file_key = Column(String(255), nullable=False)
    original_name = Column(String(255), nullable=False)
    mime_type = Column(String(100), nullable=False)
    file_size = Column(Integer, nullable=False)
    status = Column(String(30), nullable=False, default="pending")
    review_note = Column(Text, nullable=True)

    __table_args__ = (
        CheckConstraint(
            "doc_type IN ('national_id', 'photo', 'parental_authorization', 'level_certificate')",
            name="ck_reg_doc_type",
        ),
        CheckConstraint("status IN ('pending', 'approved', 'rejected')", name="ck_reg_doc_status"),
    )

    registration = relationship("Registration", back_populates="documents")


class OtpCode(Base):
    __tablename__ = "otp_codes"

    id = Column(Integer, primary_key=True, index=True)
    target = Column(String(180), nullable=False, index=True)
    channel = Column(String(20), nullable=False, default="email")
    purpose = Column(String(50), nullable=False, default="registration")
    code_hash = Column(String(128), nullable=False)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    attempts = Column(Integer, nullable=False, default=0)
    max_attempts = Column(Integer, nullable=False, default=5)
    consumed_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
