"""add set scoring

Revision ID: 7a6e2fc01d4b
Revises: 3c5a18e7b4d2
Create Date: 2026-12-21 23:00:00.000000

"""

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str | None = "7a6e2fc01d4b"
down_revision: str | None = "3c5a18e7b4d2"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
    op.add_column(
        "tournaments",
        sa.Column("set_scoring_enabled", sa.Boolean(), server_default=sa.false(), nullable=False),
    )
    op.add_column(
        "stage_items",
        sa.Column("uses_set_scoring", sa.Boolean(), server_default=sa.false(), nullable=False),
    )
    op.add_column("matches", sa.Column("stage_item_input1_set1_score", sa.Integer(), nullable=True))
    op.add_column("matches", sa.Column("stage_item_input2_set1_score", sa.Integer(), nullable=True))
    op.add_column("matches", sa.Column("stage_item_input1_set2_score", sa.Integer(), nullable=True))
    op.add_column("matches", sa.Column("stage_item_input2_set2_score", sa.Integer(), nullable=True))
    op.execute(
        """
        UPDATE stage_items
        SET uses_set_scoring = TRUE
        FROM stages, tournaments
        WHERE stage_items.stage_id = stages.id
          AND stages.tournament_id = tournaments.id
          AND tournaments.set_scoring_enabled IS TRUE
          AND stage_items.type IN ('ROUND_ROBIN', 'SWISS')
        """
    )


def downgrade() -> None:
    op.drop_column("matches", "stage_item_input2_set2_score")
    op.drop_column("matches", "stage_item_input1_set2_score")
    op.drop_column("matches", "stage_item_input2_set1_score")
    op.drop_column("matches", "stage_item_input1_set1_score")
    op.drop_column("stage_items", "uses_set_scoring")
    op.drop_column("tournaments", "set_scoring_enabled")
