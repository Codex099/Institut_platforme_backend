"""Add inscription overhaul tables and additive student/branch columns.

Revision ID: 20261205_01
Revises:
Create Date: 2026-12-05 14:00:00
"""
from alembic import op
import sqlalchemy as sa

revision = "20261205_01"
down_revision = None
branch_labels = None
depends_on = None


def _has_column(table_name: str, column_name: str) -> bool:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if table_name not in inspector.get_table_names():
        return False
    return any(col["name"] == column_name for col in inspector.get_columns(table_name))


def _has_table(table_name: str) -> bool:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    return table_name in inspector.get_table_names()


def upgrade() -> None:
    if not _has_column("branches", "lat"):
        op.add_column("branches", sa.Column("lat", sa.Float(), nullable=True))
    if not _has_column("branches", "lng"):
        op.add_column("branches", sa.Column("lng", sa.Float(), nullable=True))

    if not _has_table("formation_types"):
        op.create_table(
            "formation_types",
            sa.Column("id", sa.Integer(), primary_key=True),
            sa.Column("code", sa.String(40), nullable=False, unique=True),
            sa.Column("label_ar", sa.String(120), nullable=False),
            sa.Column("label_fr", sa.String(120), nullable=False),
            sa.Column("label_en", sa.String(120), nullable=False),
            sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        )

    if not _has_table("education_levels"):
        op.create_table(
            "education_levels",
            sa.Column("id", sa.Integer(), primary_key=True),
            sa.Column("category", sa.String(30), nullable=False),
            sa.Column("code", sa.String(60), nullable=False, unique=True),
            sa.Column("label_ar", sa.String(120), nullable=False),
            sa.Column("label_fr", sa.String(120), nullable=False),
            sa.Column("label_en", sa.String(120), nullable=False),
            sa.Column("requires_details", sa.Boolean(), nullable=False, server_default="0"),
            sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("is_active", sa.Boolean(), nullable=False, server_default="1"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        )

    if not _has_table("formations"):
        op.create_table(
            "formations",
            sa.Column("id", sa.Integer(), primary_key=True),
            sa.Column("type_id", sa.Integer(), sa.ForeignKey("formation_types.id", ondelete="RESTRICT"), nullable=False),
            sa.Column("code", sa.String(60), nullable=False, unique=True),
            sa.Column("name_ar", sa.String(180), nullable=False),
            sa.Column("name_fr", sa.String(180), nullable=False),
            sa.Column("name_en", sa.String(180), nullable=True),
            sa.Column("mode", sa.String(20), nullable=False, server_default="both"),
            sa.Column("description_ar", sa.Text(), nullable=True),
            sa.Column("description_fr", sa.Text(), nullable=True),
            sa.Column("is_active", sa.Boolean(), nullable=False, server_default="1"),
            sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.CheckConstraint("mode IN ('online', 'presentiel', 'both')", name="ck_formation_mode"),
        )

    if not _has_table("branch_formations"):
        op.create_table(
            "branch_formations",
            sa.Column("id", sa.Integer(), primary_key=True),
            sa.Column("branch_id", sa.Integer(), sa.ForeignKey("branches.id", ondelete="CASCADE"), nullable=False),
            sa.Column("formation_id", sa.Integer(), sa.ForeignKey("formations.id", ondelete="CASCADE"), nullable=False),
            sa.Column("is_active", sa.Boolean(), nullable=False, server_default="1"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.UniqueConstraint("branch_id", "formation_id", name="uq_branch_formation"),
        )

    if not _has_table("formation_groups"):
        op.create_table(
            "formation_groups",
            sa.Column("id", sa.Integer(), primary_key=True),
            sa.Column("formation_id", sa.Integer(), sa.ForeignKey("formations.id", ondelete="CASCADE"), nullable=False),
            sa.Column("branch_id", sa.Integer(), sa.ForeignKey("branches.id", ondelete="CASCADE"), nullable=True),
            sa.Column("mode", sa.String(20), nullable=False, server_default="presentiel"),
            sa.Column("group_code", sa.String(60), nullable=False),
            sa.Column("name_ar", sa.String(160), nullable=False),
            sa.Column("name_fr", sa.String(160), nullable=True),
            sa.Column("schedule_ar", sa.String(200), nullable=False),
            sa.Column("schedule_fr", sa.String(200), nullable=True),
            sa.Column("teacher_name", sa.String(150), nullable=True),
            sa.Column("room_name", sa.String(100), nullable=True),
            sa.Column("capacity", sa.Integer(), nullable=False, server_default="20"),
            sa.Column("enrolled_count", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("level_target", sa.String(100), nullable=True),
            sa.Column("is_accelerated", sa.Boolean(), nullable=False, server_default="0"),
            sa.Column("is_active", sa.Boolean(), nullable=False, server_default="1"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        )

    if not _has_table("price_plans"):
        op.create_table(
            "price_plans",
            sa.Column("id", sa.Integer(), primary_key=True),
            sa.Column("formation_id", sa.Integer(), sa.ForeignKey("formations.id", ondelete="CASCADE"), nullable=True),
            sa.Column("group_id", sa.Integer(), sa.ForeignKey("formation_groups.id", ondelete="CASCADE"), nullable=True),
            sa.Column("mode", sa.String(20), nullable=False, server_default="both"),
            sa.Column("label_ar", sa.String(160), nullable=False),
            sa.Column("label_fr", sa.String(160), nullable=False),
            sa.Column("amount", sa.Numeric(12, 2), nullable=False),
            sa.Column("currency", sa.String(10), nullable=False, server_default="DZD"),
            sa.Column("billing_period", sa.String(40), nullable=False, server_default="session"),
            sa.Column("is_accelerated_rate", sa.Boolean(), nullable=False, server_default="0"),
            sa.Column("is_active", sa.Boolean(), nullable=False, server_default="1"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        )

    for col_name, col_type in [
        ("birth_place", sa.String(150)),
        ("education_level_id", sa.Integer()),
        ("education_level_detail", sa.String(255)),
        ("employee_sector", sa.String(150)),
        ("study_mode", sa.String(20)),
    ]:
        if not _has_column("students", col_name):
            op.add_column("students", sa.Column(col_name, col_type, nullable=True))

    if not _has_table("guardians"):
        op.create_table(
            "guardians",
            sa.Column("id", sa.Integer(), primary_key=True),
            sa.Column("student_id", sa.Integer(), sa.ForeignKey("students.id", ondelete="CASCADE"), nullable=False),
            sa.Column("full_name", sa.String(160), nullable=False),
            sa.Column("relationship", sa.String(60), nullable=False, server_default="father"),
            sa.Column("phone", sa.String(50), nullable=False),
            sa.Column("email", sa.String(180), nullable=True),
            sa.Column("national_id", sa.String(80), nullable=True),
            sa.Column("address", sa.String(255), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        )

    if not _has_table("registrations"):
        op.create_table(
            "registrations",
            sa.Column("id", sa.Integer(), primary_key=True),
            sa.Column("draft_key", sa.String(80), nullable=False, unique=True),
            sa.Column("student_id", sa.Integer(), sa.ForeignKey("students.id", ondelete="SET NULL"), nullable=True),
            sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
            sa.Column("mode", sa.String(20), nullable=False),
            sa.Column("branch_id", sa.Integer(), sa.ForeignKey("branches.id", ondelete="SET NULL"), nullable=True),
            sa.Column("status", sa.String(30), nullable=False, server_default="draft"),
            sa.Column("qr_token", sa.String(128), nullable=True, unique=True),
            sa.Column("receipt_number", sa.String(60), nullable=True, unique=True),
            sa.Column("total_amount", sa.Numeric(12, 2), nullable=False, server_default="0"),
            sa.Column("idempotency_key", sa.String(120), nullable=True, unique=True),
            sa.Column("draft_payload_json", sa.Text(), nullable=True),
            sa.Column("confirmed_at", sa.DateTime(timezone=True), nullable=True),
            sa.Column("reviewed_by", sa.Integer(), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
            sa.Column("review_note", sa.Text(), nullable=True),
            sa.Column("reviewed_at", sa.DateTime(timezone=True), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        )

    if not _has_table("registration_items"):
        op.create_table(
            "registration_items",
            sa.Column("id", sa.Integer(), primary_key=True),
            sa.Column("registration_id", sa.Integer(), sa.ForeignKey("registrations.id", ondelete="CASCADE"), nullable=False),
            sa.Column("formation_id", sa.Integer(), sa.ForeignKey("formations.id", ondelete="RESTRICT"), nullable=False),
            sa.Column("group_id", sa.Integer(), sa.ForeignKey("formation_groups.id", ondelete="RESTRICT"), nullable=False),
            sa.Column("price_plan_id", sa.Integer(), sa.ForeignKey("price_plans.id", ondelete="SET NULL"), nullable=True),
            sa.Column("unit_amount", sa.Numeric(12, 2), nullable=False, server_default="0"),
            sa.Column("is_accelerated", sa.Boolean(), nullable=False, server_default="0"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        )

    if not _has_table("registration_documents"):
        op.create_table(
            "registration_documents",
            sa.Column("id", sa.Integer(), primary_key=True),
            sa.Column("registration_id", sa.Integer(), sa.ForeignKey("registrations.id", ondelete="CASCADE"), nullable=False),
            sa.Column("doc_type", sa.String(40), nullable=False),
            sa.Column("file_key", sa.String(255), nullable=False),
            sa.Column("original_name", sa.String(255), nullable=False),
            sa.Column("mime_type", sa.String(100), nullable=False),
            sa.Column("file_size", sa.Integer(), nullable=False),
            sa.Column("status", sa.String(30), nullable=False, server_default="pending"),
            sa.Column("review_note", sa.Text(), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        )

    if not _has_table("otp_codes"):
        op.create_table(
            "otp_codes",
            sa.Column("id", sa.Integer(), primary_key=True),
            sa.Column("target", sa.String(180), nullable=False),
            sa.Column("channel", sa.String(20), nullable=False, server_default="email"),
            sa.Column("purpose", sa.String(50), nullable=False, server_default="registration"),
            sa.Column("code_hash", sa.String(128), nullable=False),
            sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
            sa.Column("attempts", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("max_attempts", sa.Integer(), nullable=False, server_default="5"),
            sa.Column("consumed_at", sa.DateTime(timezone=True), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        )


def downgrade() -> None:
    for tbl in [
        "otp_codes",
        "registration_documents",
        "registration_items",
        "registrations",
        "guardians",
        "price_plans",
        "formation_groups",
        "branch_formations",
        "formations",
        "education_levels",
        "formation_types",
    ]:
        if _has_table(tbl):
            op.drop_table(tbl)
