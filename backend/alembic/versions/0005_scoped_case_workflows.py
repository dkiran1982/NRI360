"""add scoped roles, service decisions, messages and activity history

Revision ID: 0005
Revises: 0004
Create Date: 2026-12-07
"""
import sqlalchemy as sa
from alembic import op

revision = "0005"
down_revision = "0004"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "admin_users",
        sa.Column("verticals", sa.JSON(), nullable=False, server_default=sa.text("'[]'")),
    )
    op.add_column("admin_users", sa.Column("service", sa.String(60), nullable=True))
    op.execute("UPDATE admin_users SET role = 'owner' WHERE role = 'super_admin'")
    op.create_index("ix_admin_users_service", "admin_users", ["service"])

    op.add_column(
        "intake_services",
        sa.Column("approval_status", sa.String(20), nullable=False, server_default="pending"),
    )
    op.create_index("ix_intake_services_approval_status", "intake_services", ["approval_status"])
    op.add_column(
        "intake_services",
        sa.Column("workflow_status", sa.String(20), nullable=False, server_default="new"),
    )
    op.create_index("ix_intake_services_workflow_status", "intake_services", ["workflow_status"])

    op.create_table(
        "case_messages",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("intake_service_id", sa.Uuid(), sa.ForeignKey("intake_services.id", ondelete="CASCADE"), nullable=False),
        sa.Column("sender_role", sa.String(20), nullable=False),
        sa.Column("sender_admin_id", sa.Uuid(), sa.ForeignKey("admin_users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("sender_client_id", sa.Uuid(), sa.ForeignKey("clients.id", ondelete="SET NULL"), nullable=True),
        sa.Column("body", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_case_messages_intake_service_id", "case_messages", ["intake_service_id"])
    op.create_index("ix_case_messages_service_created", "case_messages", ["intake_service_id", "created_at"])
    op.create_index("ix_case_messages_created_at", "case_messages", ["created_at"])

    op.create_table(
        "case_activity",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("client_id", sa.Uuid(), sa.ForeignKey("clients.id", ondelete="CASCADE"), nullable=False),
        sa.Column("intake_id", sa.Uuid(), sa.ForeignKey("intakes.id", ondelete="CASCADE"), nullable=True),
        sa.Column("intake_service_id", sa.Uuid(), sa.ForeignKey("intake_services.id", ondelete="CASCADE"), nullable=True),
        sa.Column("actor_role", sa.String(20), nullable=False),
        sa.Column("actor_admin_id", sa.Uuid(), sa.ForeignKey("admin_users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("event_type", sa.String(40), nullable=False),
        sa.Column("summary", sa.String(300), nullable=False),
        sa.Column("changes", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_case_activity_client_id", "case_activity", ["client_id"])
    op.create_index("ix_case_activity_intake_id", "case_activity", ["intake_id"])
    op.create_index("ix_case_activity_intake_service_id", "case_activity", ["intake_service_id"])
    op.create_index("ix_case_activity_event_type", "case_activity", ["event_type"])
    op.create_index("ix_case_activity_created_at", "case_activity", ["created_at"])


def downgrade() -> None:
    op.drop_table("case_activity")
    op.drop_table("case_messages")
    op.drop_index("ix_intake_services_workflow_status", table_name="intake_services")
    op.drop_column("intake_services", "workflow_status")
    op.drop_index("ix_intake_services_approval_status", table_name="intake_services")
    op.drop_column("intake_services", "approval_status")
    op.drop_index("ix_admin_users_service", table_name="admin_users")
    op.drop_column("admin_users", "service")
    op.drop_column("admin_users", "verticals")
