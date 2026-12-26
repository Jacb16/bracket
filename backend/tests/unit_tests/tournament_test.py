import pytest
from heliclockter import datetime_utc

from bracket.models.db.tournament import TournamentInsertable
from bracket.utils.id_types import ClubId


@pytest.mark.parametrize("custom_duration_minutes, expected", [(None, 20), (30, 30)])
def test_match_duration_uses_configured_duration_for_set_scoring(
    custom_duration_minutes: int | None, expected: int
) -> None:
    now = datetime_utc.now()
    tournament = TournamentInsertable(
        club_id=ClubId(1),
        name="Set scoring tournament",
        created=now,
        start_time=now,
        duration_minutes=20,
        margin_minutes=5,
        dashboard_public=True,
        players_can_be_in_multiple_teams=False,
        auto_assign_courts=True,
        set_scoring_enabled=True,
    )

    assert tournament.get_match_duration_minutes(custom_duration_minutes) == expected
