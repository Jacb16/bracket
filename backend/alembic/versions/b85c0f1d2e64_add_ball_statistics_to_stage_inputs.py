"""add ball statistics to stage inputs

Revision ID: b85c0f1d2e64
Revises: 7a6e2fc01d4b
Create Date: 2026-12-23 14:45:00.000000

"""

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str | None = "b85c0f1d2e64"
down_revision: str | None = "7a6e2fc01d4b"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
    op.add_column(
        "stage_item_inputs",
        sa.Column("balls_for", sa.Integer(), server_default="0", nullable=False),
    )
    op.add_column(
        "stage_item_inputs",
        sa.Column("balls_against", sa.Integer(), server_default="0", nullable=False),
    )
    op.execute(
        """
        WITH ball_totals AS (
            SELECT
                participant.id,
                SUM(
                    CASE
                        WHEN
                            tournament.set_scoring_enabled
                            AND stage_item.type IN ('ROUND_ROBIN', 'SWISS')
                        THEN
                            CASE
                                WHEN
                                    played_match.stage_item_input1_set1_score IS NULL
                                    OR played_match.stage_item_input1_set2_score IS NULL
                                    OR played_match.stage_item_input2_set1_score IS NULL
                                    OR played_match.stage_item_input2_set2_score IS NULL
                                THEN 0
                                WHEN played_match.stage_item_input1_id = participant.id
                                THEN
                                    played_match.stage_item_input1_set1_score
                                    + played_match.stage_item_input1_set2_score
                                ELSE
                                    played_match.stage_item_input2_set1_score
                                    + played_match.stage_item_input2_set2_score
                            END
                        WHEN played_match.stage_item_input1_id = participant.id
                        THEN played_match.stage_item_input1_score
                        ELSE played_match.stage_item_input2_score
                    END
                ) AS balls_for,
                SUM(
                    CASE
                        WHEN
                            tournament.set_scoring_enabled
                            AND stage_item.type IN ('ROUND_ROBIN', 'SWISS')
                        THEN
                            CASE
                                WHEN
                                    played_match.stage_item_input1_set1_score IS NULL
                                    OR played_match.stage_item_input1_set2_score IS NULL
                                    OR played_match.stage_item_input2_set1_score IS NULL
                                    OR played_match.stage_item_input2_set2_score IS NULL
                                THEN 0
                                WHEN played_match.stage_item_input1_id = participant.id
                                THEN
                                    played_match.stage_item_input2_set1_score
                                    + played_match.stage_item_input2_set2_score
                                ELSE
                                    played_match.stage_item_input1_set1_score
                                    + played_match.stage_item_input1_set2_score
                            END
                        WHEN played_match.stage_item_input1_id = participant.id
                        THEN played_match.stage_item_input2_score
                        ELSE played_match.stage_item_input1_score
                    END
                ) AS balls_against
            FROM stage_item_inputs participant
            JOIN rounds
                ON rounds.stage_item_id = participant.stage_item_id
                AND rounds.is_draft IS FALSE
            JOIN matches played_match ON
                played_match.round_id = rounds.id
                AND (
                    played_match.stage_item_input1_id = participant.id
                    OR played_match.stage_item_input2_id = participant.id
                )
            JOIN stage_items stage_item ON stage_item.id = participant.stage_item_id
            JOIN stages stage ON stage.id = stage_item.stage_id
            JOIN tournaments tournament ON tournament.id = stage.tournament_id
            GROUP BY participant.id
        )
        UPDATE stage_item_inputs participant
        SET
            balls_for = ball_totals.balls_for,
            balls_against = ball_totals.balls_against
        FROM ball_totals
        WHERE participant.id = ball_totals.id
        """
    )


def downgrade() -> None:
    op.drop_column("stage_item_inputs", "balls_against")
    op.drop_column("stage_item_inputs", "balls_for")
