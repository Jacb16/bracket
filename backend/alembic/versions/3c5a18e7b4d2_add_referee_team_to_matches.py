"""add referee team to matches

Revision ID: 3c5a18e7b4d2
Revises: c1ab44651e79
Create Date: 2026-12-21 16:30:00.000000

"""

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str | None = "3c5a18e7b4d2"
down_revision: str | None = "c1ab44651e79"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
    op.add_column("matches", sa.Column("referee_team_id", sa.BigInteger(), nullable=True))
    op.create_foreign_key(
        "matches_referee_team_id_fkey", "matches", "teams", ["referee_team_id"], ["id"]
    )


def downgrade() -> None:
    op.drop_constraint("matches_referee_team_id_fkey", "matches", type_="foreignkey")
    op.drop_column("matches", "referee_team_id")
