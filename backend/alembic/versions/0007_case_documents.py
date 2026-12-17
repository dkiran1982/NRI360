"""client document uploads

Revision ID: 0007
Revises: 0006
Create Date: 2026-12-17
"""
import sqlalchemy as sa
from alembic import op

revision = "0007"
down_revision = "0006"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "case_documents",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("intake_service_id", sa.Uuid(), sa.ForeignKey("intake_services.id", ondelete="CASCADE"), nullable=False),
        sa.Column("uploaded_by_client_id", sa.Uuid(), sa.ForeignKey("clients.id", ondelete="SET NULL"), nullable=True),
        sa.Column("original_name", sa.String(200), nullable=False),
        sa.Column("content_type", sa.String(100), nullable=False),
        sa.Column("size_bytes", sa.Integer(), nullable=False),
        sa.Column("sha256", sa.String(64), nullable=False),
        sa.Column("storage_name", sa.String(64), nullable=False, unique=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_case_documents_intake_service_id", "case_documents", ["intake_service_id"])
    op.create_index("ix_case_documents_created_at", "case_documents", ["created_at"])


def downgrade() -> None:
    op.drop_table("case_documents")
