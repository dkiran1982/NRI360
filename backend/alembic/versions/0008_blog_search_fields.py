"""blog category, tags and search title and description

Revision ID: 0008
Revises: 0007
Create Date: 2026-12-24
"""
import sqlalchemy as sa
from alembic import op

revision = "0008"
down_revision = "0007"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("blog_posts", sa.Column("category", sa.String(60), nullable=False, server_default=""))
    op.add_column("blog_posts", sa.Column("tags", sa.JSON(), nullable=False, server_default=sa.text("'[]'")))
    op.add_column("blog_posts", sa.Column("meta_title", sa.String(70), nullable=False, server_default=""))
    op.add_column("blog_posts", sa.Column("meta_description", sa.String(200), nullable=False, server_default=""))
    op.create_index("ix_blog_posts_category", "blog_posts", ["category"])


def downgrade() -> None:
    op.drop_index("ix_blog_posts_category", table_name="blog_posts")
    op.drop_column("blog_posts", "meta_description")
    op.drop_column("blog_posts", "meta_title")
    op.drop_column("blog_posts", "tags")
    op.drop_column("blog_posts", "category")
