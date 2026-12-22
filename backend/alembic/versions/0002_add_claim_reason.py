"""add claim_reason column to disputes

Revision ID: 0002_add_claim_reason
Revises: 0001_initial_schema
Create Date: 2026-12-22 20:50:00.000000
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = "0002_add_claim_reason"
down_revision: Union[str, Sequence[str], None] = "0001_initial_schema"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "disputes" in inspector.get_table_names():
        columns = {c["name"] for c in inspector.get_columns("disputes")}
        if "claim_reason" not in columns:
            op.add_column("disputes", sa.Column("claim_reason", sa.Text(), nullable=True))


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "disputes" in inspector.get_table_names():
        columns = {c["name"] for c in inspector.get_columns("disputes")}
        if "claim_reason" in columns:
            op.drop_column("disputes", "claim_reason")
