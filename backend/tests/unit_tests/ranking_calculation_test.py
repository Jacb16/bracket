from decimal import Decimal

from heliclockter import datetime_utc

from bracket.logic.ranking.calculation import (
    determine_ranking_for_stage_item,
    determine_team_ranking_for_stage_item,
)
from bracket.logic.ranking.statistics import TeamStatistics
from bracket.models.db.match import MatchWithDetails, MatchWithDetailsDefinitive
from bracket.models.db.ranking import Ranking
from bracket.models.db.stage_item import StageType
from bracket.models.db.stage_item_inputs import StageItemInputFinal
from bracket.models.db.team import Team
from bracket.models.db.util import RoundWithMatches, StageItemWithRounds
from bracket.utils.dummy_records import DUMMY_TEAM1, DUMMY_TEAM2
from bracket.utils.id_types import (
    MatchId,
    RankingId,
    RoundId,
    StageId,
    StageItemId,
    StageItemInputId,
    TeamId,
    TournamentId,
)


def test_determine_ranking_for_stage_item_elimination() -> None:
    tournament_id = TournamentId(-1)
    now = datetime_utc.now()
    stage_item_input1 = StageItemInputFinal(
        id=StageItemInputId(-1),
        team_id=TeamId(-1),
        slot=1,
        tournament_id=tournament_id,
        team=Team(**DUMMY_TEAM1.model_dump(), id=TeamId(-1)),
    )
    stage_item_input2 = StageItemInputFinal(
        id=StageItemInputId(-2),
        team_id=TeamId(-2),
        slot=1,
        tournament_id=tournament_id,
        team=Team(**DUMMY_TEAM2.model_dump(), id=TeamId(-2)),
    )

    ranking = determine_ranking_for_stage_item(
        StageItemWithRounds(
            rounds=[
                RoundWithMatches(
                    id=RoundId(-1),
                    matches=[
                        MatchWithDetailsDefinitive(
                            id=MatchId(-1),
                            stage_item_input1=stage_item_input1,
                            stage_item_input2=stage_item_input2,
                            created=now,
                            duration_minutes=90,
                            margin_minutes=15,
                            round_id=RoundId(-1),
                            stage_item_input1_score=2,
                            stage_item_input2_score=0,
                            stage_item_input1_conflict=False,
                            stage_item_input2_conflict=False,
                        ),
                        MatchWithDetailsDefinitive(
                            id=MatchId(-2),
                            stage_item_input1=stage_item_input1,
                            stage_item_input2=stage_item_input2,
                            created=now,
                            duration_minutes=90,
                            margin_minutes=15,
                            round_id=RoundId(-1),
                            stage_item_input1_score=2,
                            stage_item_input2_score=2,
                            stage_item_input1_conflict=False,
                            stage_item_input2_conflict=False,
                        ),
                        MatchWithDetails(  # This gets ignored in ranking calculation
                            id=MatchId(-3),
                            created=now,
                            duration_minutes=90,
                            margin_minutes=15,
                            round_id=RoundId(-1),
                            stage_item_input1_score=3,
                            stage_item_input2_score=2,
                            stage_item_input1_conflict=False,
                            stage_item_input2_conflict=False,
                        ),
                    ],
                    stage_item_id=StageItemId(-1),
                    created=now,
                    is_draft=False,
                    name="",
                )
            ],
            inputs=[stage_item_input1, stage_item_input2],
            type_name="Single Elimination",
            team_count=4,
            ranking_id=None,
            id=StageItemId(-1),
            stage_id=StageId(-1),
            name="",
            created=now,
            type=StageType.SINGLE_ELIMINATION,
        ),
        Ranking(
            id=RankingId(-1),
            tournament_id=tournament_id,
            created=now,
            win_points=Decimal("3.5"),
            draw_points=Decimal("1.25"),
            loss_points=Decimal("0.0"),
            add_score_points=False,
            position=0,
        ),
    )

    assert ranking == {
        -2: TeamStatistics(
            wins=0,
            draws=1,
            losses=1,
            points=Decimal("1.25"),
            balls_for=2,
            balls_against=4,
        ),
        -1: TeamStatistics(
            wins=1,
            draws=1,
            losses=0,
            points=Decimal("4.75"),
            balls_for=4,
            balls_against=2,
        ),
    }


def test_determine_ranking_for_stage_item_swiss() -> None:
    tournament_id = TournamentId(-1)
    now = datetime_utc.now()
    stage_item_input1 = StageItemInputFinal(
        id=StageItemInputId(-1),
        team_id=TeamId(-1),
        slot=1,
        tournament_id=tournament_id,
        team=Team(**DUMMY_TEAM1.model_dump(), id=TeamId(-1)),
    )
    stage_item_input2 = StageItemInputFinal(
        id=StageItemInputId(-2),
        team_id=TeamId(-2),
        slot=1,
        tournament_id=tournament_id,
        team=Team(**DUMMY_TEAM2.model_dump(), id=TeamId(-2)),
    )

    ranking = determine_ranking_for_stage_item(
        StageItemWithRounds(
            rounds=[
                RoundWithMatches(
                    id=RoundId(-1),
                    matches=[
                        MatchWithDetailsDefinitive(
                            id=MatchId(-1),
                            stage_item_input1=stage_item_input1,
                            stage_item_input2=stage_item_input2,
                            created=now,
                            duration_minutes=90,
                            margin_minutes=15,
                            round_id=RoundId(-1),
                            stage_item_input1_score=2,
                            stage_item_input2_score=0,
                            stage_item_input1_conflict=False,
                            stage_item_input2_conflict=False,
                        ),
                        MatchWithDetailsDefinitive(
                            id=MatchId(-2),
                            stage_item_input1=stage_item_input1,
                            stage_item_input2=stage_item_input2,
                            created=now,
                            duration_minutes=90,
                            margin_minutes=15,
                            round_id=RoundId(-1),
                            stage_item_input1_score=2,
                            stage_item_input2_score=2,
                            stage_item_input1_conflict=False,
                            stage_item_input2_conflict=False,
                        ),
                        MatchWithDetails(  # This gets ignored in ranking calculation
                            id=MatchId(-3),
                            created=now,
                            duration_minutes=90,
                            margin_minutes=15,
                            round_id=RoundId(-1),
                            stage_item_input1_score=3,
                            stage_item_input2_score=2,
                            stage_item_input1_conflict=False,
                            stage_item_input2_conflict=False,
                        ),
                    ],
                    stage_item_id=StageItemId(-1),
                    created=now,
                    is_draft=False,
                    name="",
                )
            ],
            inputs=[stage_item_input1, stage_item_input2],
            type_name="Swiss",
            team_count=4,
            ranking_id=None,
            id=StageItemId(-1),
            stage_id=StageId(-1),
            name="",
            created=now,
            type=StageType.SWISS,
        ),
        Ranking(
            id=RankingId(-1),
            tournament_id=tournament_id,
            created=now,
            win_points=Decimal("3.5"),
            draw_points=Decimal("1.25"),
            loss_points=Decimal("0.0"),
            add_score_points=False,
            position=0,
        ),
    )

    assert ranking == {
        -2: TeamStatistics(
            wins=0,
            draws=1,
            losses=1,
            points=Decimal("1208"),
            balls_for=2,
            balls_against=4,
        ),
        -1: TeamStatistics(
            wins=1,
            draws=1,
            losses=0,
            points=Decimal("1320"),
            balls_for=4,
            balls_against=2,
        ),
    }


def test_determine_ranking_for_stage_item_swiss_no_matches() -> None:
    tournament_id = TournamentId(-1)
    now = datetime_utc.now()
    stage_item_input1 = StageItemInputFinal(
        id=StageItemInputId(-1),
        team_id=TeamId(-1),
        slot=1,
        tournament_id=tournament_id,
        team=Team(**DUMMY_TEAM1.model_dump(), id=TeamId(-1)),
    )
    stage_item_input2 = StageItemInputFinal(
        id=StageItemInputId(-2),
        team_id=TeamId(-2),
        slot=1,
        tournament_id=tournament_id,
        team=Team(**DUMMY_TEAM2.model_dump(), id=TeamId(-2)),
    )

    ranking = determine_ranking_for_stage_item(
        StageItemWithRounds(
            rounds=[
                RoundWithMatches(
                    id=RoundId(-1),
                    matches=[],
                    stage_item_id=StageItemId(-1),
                    created=now,
                    is_draft=False,
                    name="",
                )
            ],
            inputs=[stage_item_input1, stage_item_input2],
            type_name="Swiss",
            team_count=2,
            ranking_id=None,
            id=StageItemId(-1),
            stage_id=StageId(-1),
            name="",
            created=now,
            type=StageType.SWISS,
        ),
        Ranking(
            id=RankingId(-1),
            tournament_id=tournament_id,
            created=now,
            win_points=Decimal("3.5"),
            draw_points=Decimal("1.25"),
            loss_points=Decimal("0.0"),
            add_score_points=False,
            position=0,
        ),
    )

    assert ranking == {
        -2: TeamStatistics(wins=0, draws=0, losses=0, points=Decimal("1200")),
        -1: TeamStatistics(wins=0, draws=0, losses=0, points=Decimal("1200")),
    }


def test_round_robin_ranking_counts_points_per_set() -> None:
    tournament_id = TournamentId(-1)
    now = datetime_utc.now()
    inputs = [
        StageItemInputFinal(
            id=StageItemInputId(-1),
            team_id=TeamId(-1),
            slot=1,
            tournament_id=tournament_id,
            team=Team(**DUMMY_TEAM1.model_dump(), id=TeamId(-1)),
        ),
        StageItemInputFinal(
            id=StageItemInputId(-2),
            team_id=TeamId(-2),
            slot=2,
            tournament_id=tournament_id,
            team=Team(**DUMMY_TEAM2.model_dump(), id=TeamId(-2)),
        ),
    ]
    match = MatchWithDetailsDefinitive(
        id=MatchId(-1),
        stage_item_input1=inputs[0],
        stage_item_input2=inputs[1],
        created=now,
        duration_minutes=10,
        margin_minutes=0,
        round_id=RoundId(-1),
        stage_item_input1_score=0,
        stage_item_input2_score=0,
        stage_item_input1_set1_score=3,
        stage_item_input2_set1_score=2,
        stage_item_input1_set2_score=1,
        stage_item_input2_set2_score=1,
        stage_item_input1_conflict=False,
        stage_item_input2_conflict=False,
        uses_set_scoring=True,
    )
    assert match.has_result is True
    stage_item = StageItemWithRounds(
        rounds=[
            RoundWithMatches(
                id=RoundId(-1),
                matches=[match],
                stage_item_id=StageItemId(-1),
                created=now,
                is_draft=False,
                name="Round 1",
            )
        ],
        inputs=inputs,
        type_name="Round Robin",
        team_count=2,
        ranking_id=RankingId(-1),
        id=StageItemId(-1),
        stage_id=StageId(-1),
        name="Group A",
        created=now,
        type=StageType.ROUND_ROBIN,
    )
    ranking = Ranking(
        id=RankingId(-1),
        tournament_id=tournament_id,
        created=now,
        win_points=Decimal("3.5"),
        draw_points=Decimal("1.25"),
        loss_points=Decimal("0.0"),
        add_score_points=False,
        position=0,
    )

    statistics = determine_ranking_for_stage_item(stage_item, ranking)

    assert statistics[inputs[0].id] == TeamStatistics(
        wins=1,
        draws=0,
        losses=0,
        points=Decimal("4.75"),
        balls_for=4,
        balls_against=3,
    )
    assert statistics[inputs[1].id] == TeamStatistics(
        wins=0,
        draws=0,
        losses=1,
        points=Decimal("1.25"),
        balls_for=3,
        balls_against=4,
    )


def test_set_scoring_match_result_is_independent_of_ranking_points() -> None:
    tournament_id = TournamentId(-1)
    now = datetime_utc.now()
    inputs = [
        StageItemInputFinal(
            id=StageItemInputId(-1),
            team_id=TeamId(-1),
            slot=1,
            tournament_id=tournament_id,
            team=Team(**DUMMY_TEAM1.model_dump(), id=TeamId(-1)),
        ),
        StageItemInputFinal(
            id=StageItemInputId(-2),
            team_id=TeamId(-2),
            slot=2,
            tournament_id=tournament_id,
            team=Team(**DUMMY_TEAM2.model_dump(), id=TeamId(-2)),
        ),
    ]
    match = MatchWithDetailsDefinitive(
        id=MatchId(-1),
        stage_item_input1=inputs[0],
        stage_item_input2=inputs[1],
        created=now,
        duration_minutes=10,
        margin_minutes=0,
        round_id=RoundId(-1),
        stage_item_input1_score=0,
        stage_item_input2_score=0,
        stage_item_input1_set1_score=3,
        stage_item_input2_set1_score=2,
        stage_item_input1_set2_score=1,
        stage_item_input2_set2_score=1,
        stage_item_input1_conflict=False,
        stage_item_input2_conflict=False,
        uses_set_scoring=True,
    )
    stage_item = StageItemWithRounds(
        rounds=[
            RoundWithMatches(
                id=RoundId(-1),
                matches=[match],
                stage_item_id=StageItemId(-1),
                created=now,
                is_draft=False,
                name="Round 1",
            )
        ],
        inputs=inputs,
        type_name="Round Robin",
        team_count=2,
        ranking_id=RankingId(-1),
        id=StageItemId(-1),
        stage_id=StageId(-1),
        name="Group A",
        created=now,
        type=StageType.ROUND_ROBIN,
    )
    ranking = Ranking(
        id=RankingId(-1),
        tournament_id=tournament_id,
        created=now,
        win_points=Decimal("-100"),
        draw_points=Decimal("1"),
        loss_points=Decimal("50"),
        add_score_points=False,
        position=0,
    )

    statistics = determine_ranking_for_stage_item(stage_item, ranking)

    assert statistics[inputs[0].id] == TeamStatistics(
        wins=1,
        draws=0,
        losses=0,
        points=Decimal("-99"),
        balls_for=4,
        balls_against=3,
    )
    assert statistics[inputs[1].id] == TeamStatistics(
        wins=0,
        draws=0,
        losses=1,
        points=Decimal("51"),
        balls_for=3,
        balls_against=4,
    )


def test_swiss_set_scoring_uses_elo_per_set_and_ignores_incomplete_results() -> None:
    tournament_id = TournamentId(-1)
    now = datetime_utc.now()
    inputs = [
        StageItemInputFinal(
            id=StageItemInputId(-1),
            team_id=TeamId(-1),
            slot=1,
            tournament_id=tournament_id,
            team=Team(**DUMMY_TEAM1.model_dump(), id=TeamId(-1)),
        ),
        StageItemInputFinal(
            id=StageItemInputId(-2),
            team_id=TeamId(-2),
            slot=2,
            tournament_id=tournament_id,
            team=Team(**DUMMY_TEAM2.model_dump(), id=TeamId(-2)),
        ),
    ]
    match = MatchWithDetailsDefinitive(
        id=MatchId(-1),
        stage_item_input1=inputs[0],
        stage_item_input2=inputs[1],
        created=now,
        duration_minutes=10,
        margin_minutes=0,
        round_id=RoundId(-1),
        stage_item_input1_score=0,
        stage_item_input2_score=0,
        stage_item_input1_set1_score=3,
        stage_item_input2_set1_score=2,
        stage_item_input1_set2_score=1,
        stage_item_input2_set2_score=1,
        stage_item_input1_conflict=False,
        stage_item_input2_conflict=False,
        uses_set_scoring=True,
    )
    incomplete_match = match.model_copy(
        update={"stage_item_input2_set2_score": None, "id": MatchId(-2)}
    )
    assert incomplete_match.has_result is False
    stage_item = StageItemWithRounds(
        rounds=[
            RoundWithMatches(
                id=RoundId(-1),
                matches=[match, incomplete_match],
                stage_item_id=StageItemId(-1),
                created=now,
                is_draft=False,
                name="Round 1",
            )
        ],
        inputs=inputs,
        type_name="Swiss",
        team_count=2,
        ranking_id=RankingId(-1),
        id=StageItemId(-1),
        stage_id=StageId(-1),
        name="Group A",
        created=now,
        type=StageType.SWISS,
    )
    ranking = Ranking(
        id=RankingId(-1),
        tournament_id=tournament_id,
        created=now,
        win_points=Decimal("3.5"),
        draw_points=Decimal("1.25"),
        loss_points=Decimal("0.0"),
        add_score_points=False,
        position=0,
    )

    statistics = determine_ranking_for_stage_item(stage_item, ranking)

    assert statistics[inputs[0].id] == TeamStatistics(
        wins=1,
        draws=0,
        losses=0,
        points=Decimal("1320"),
        balls_for=4,
        balls_against=3,
    )
    assert statistics[inputs[1].id] == TeamStatistics(
        wins=0,
        draws=0,
        losses=1,
        points=Decimal("1208"),
        balls_for=3,
        balls_against=4,
    )


def test_team_ranking_uses_ball_difference_to_break_point_ties() -> None:
    tournament_id = TournamentId(-1)
    now = datetime_utc.now()
    inputs = [
        StageItemInputFinal(
            id=StageItemInputId(-1),
            team_id=TeamId(-1),
            slot=1,
            tournament_id=tournament_id,
            team=Team(**DUMMY_TEAM1.model_dump(), id=TeamId(-1)),
        ),
        StageItemInputFinal(
            id=StageItemInputId(-2),
            team_id=TeamId(-2),
            slot=2,
            tournament_id=tournament_id,
            team=Team(**DUMMY_TEAM2.model_dump(), id=TeamId(-2)),
        ),
    ]
    matches = [
        MatchWithDetailsDefinitive(
            id=MatchId(-1),
            stage_item_input1=inputs[0],
            stage_item_input2=inputs[1],
            created=now,
            duration_minutes=10,
            margin_minutes=0,
            round_id=RoundId(-1),
            stage_item_input1_score=4,
            stage_item_input2_score=0,
            stage_item_input1_conflict=False,
            stage_item_input2_conflict=False,
        ),
        MatchWithDetailsDefinitive(
            id=MatchId(-2),
            stage_item_input1=inputs[0],
            stage_item_input2=inputs[1],
            created=now,
            duration_minutes=10,
            margin_minutes=0,
            round_id=RoundId(-1),
            stage_item_input1_score=0,
            stage_item_input2_score=1,
            stage_item_input1_conflict=False,
            stage_item_input2_conflict=False,
        ),
    ]
    stage_item = StageItemWithRounds(
        rounds=[
            RoundWithMatches(
                id=RoundId(-1),
                matches=matches,
                stage_item_id=StageItemId(-1),
                created=now,
                is_draft=False,
                name="Round 1",
            )
        ],
        inputs=inputs,
        type_name="Round Robin",
        team_count=2,
        ranking_id=RankingId(-1),
        id=StageItemId(-1),
        stage_id=StageId(-1),
        name="Group A",
        created=now,
        type=StageType.ROUND_ROBIN,
    )
    ranking = Ranking(
        id=RankingId(-1),
        tournament_id=tournament_id,
        created=now,
        win_points=Decimal("3"),
        draw_points=Decimal("1"),
        loss_points=Decimal("0"),
        add_score_points=False,
        position=0,
    )

    team_ranking = determine_team_ranking_for_stage_item(stage_item, ranking)

    assert [stage_item_input_id for stage_item_input_id, _ in team_ranking] == [
        inputs[0].id,
        inputs[1].id,
    ]
    assert team_ranking[0][1].points == team_ranking[1][1].points
