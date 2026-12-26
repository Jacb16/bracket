from collections import Counter

from bracket.logic.scheduling.referees import choose_referee_team_id
from bracket.models.db.match import MatchWithDetails
from bracket.utils.dummy_records import DUMMY_MOCK_TIME
from bracket.utils.id_types import MatchId, RoundId, TeamId, TournamentId
from tests.unit_tests.mocks import get_2_definitive_matches_mock, get_stage_item_inputs_mock


def _final_match(
    input1_id: int,
    input2_id: int,
    feeder1_id: MatchId,
    feeder2_id: MatchId,
) -> MatchWithDetails:
    inputs = get_stage_item_inputs_mock(TournamentId(-1))
    return MatchWithDetails(
        id=MatchId(-3),
        created=DUMMY_MOCK_TIME,
        duration_minutes=90,
        margin_minutes=15,
        round_id=RoundId(-2),
        stage_item_input1_id=inputs[input1_id].id,
        stage_item_input2_id=inputs[input2_id].id,
        stage_item_input1=inputs[input1_id],
        stage_item_input2=inputs[input2_id],
        stage_item_input1_winner_from_match_id=feeder1_id,
        stage_item_input2_winner_from_match_id=feeder2_id,
        stage_item_input1_score=0,
        stage_item_input2_score=0,
        stage_item_input1_conflict=False,
        stage_item_input2_conflict=False,
    )


def test_choose_referee_from_defeated_feeder_teams_fairly() -> None:
    inputs = get_stage_item_inputs_mock(TournamentId(-1))
    inputs[2] = inputs[2].model_copy(update={"team_id": TeamId(-3)})
    semifinal1, semifinal2 = get_2_definitive_matches_mock(inputs)
    final = _final_match(0, 3, semifinal1.id, semifinal2.id)

    referee_team_id = choose_referee_team_id(
        final,
        {semifinal1.id: semifinal1, semifinal2.id: semifinal2},
        {TeamId(-1), TeamId(-2), TeamId(-3), TeamId(-4)},
        Counter({TeamId(-2): 1}),
    )

    assert referee_team_id == TeamId(-3)


def test_choose_referee_falls_back_to_non_playing_team() -> None:
    inputs = get_stage_item_inputs_mock(TournamentId(-1))
    semifinal1, semifinal2 = get_2_definitive_matches_mock(inputs)
    final = _final_match(0, 3, semifinal1.id, semifinal2.id)
    tied_semifinal1 = semifinal1.model_copy(update={"stage_item_input1_score": 0})
    tied_semifinal2 = semifinal2.model_copy(update={"stage_item_input1_score": 3})

    referee_team_id = choose_referee_team_id(
        final,
        {tied_semifinal1.id: tied_semifinal1, tied_semifinal2.id: tied_semifinal2},
        {TeamId(-1), TeamId(-2), TeamId(-3), TeamId(-4)},
        Counter(),
    )

    assert referee_team_id == TeamId(-3)
