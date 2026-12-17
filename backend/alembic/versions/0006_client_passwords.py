"""optional client passwords with lockout counters

Revision ID: 0006
Revises: 0005
Create Date: 2026-12-17
"""
import sqlalchemy as sa
from alembic import op

revision = "0006"
down_revision = "0005"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("clients", sa.Column("password_hash", sa.String(256), nullable=True))
    op.add_column("clients", sa.Column("password_failed_attempts", sa.Integer(), nullable=False, server_default="0"))
    op.add_column("clients", sa.Column("password_locked_until", sa.DateTime(timezone=True), nullable=True))


def downgrade() -> None:
    op.drop_column("clients", "password_locked_until")
    op.drop_column("clients", "password_failed_attempts")
    op.drop_column("clients", "password_hash")
