from collections import Counter
from collections.abc import Mapping, Set

from bracket.models.db.match import Match
from bracket.models.db.stage_item_inputs import StageItemInput
from bracket.models.db.team import FullTeamWithPlayers
from bracket.sql.matches import sql_set_referee_team_id
from bracket.sql.stages import get_full_tournament_details
from bracket.sql.teams import get_teams_with_members
from bracket.utils.id_types import MatchId, TeamId, TournamentId


def _input_team_id(stage_item_input: StageItemInput | None) -> TeamId | None:
    return stage_item_input.team_id if stage_item_input is not None else None


def _loser_team_id(match: Match) -> TeamId | None:
    if match.stage_item_input1_score == match.stage_item_input2_score:
        return None

    loser = (
        match.stage_item_input2
        if match.stage_item_input1_score > match.stage_item_input2_score
        else match.stage_item_input1
    )
    return _input_team_id(loser)


def choose_referee_team_id(
    match: Match,
    matches_by_id: Mapping[MatchId, Match],
    active_team_ids: Set[TeamId],
    referee_counts: Counter[TeamId],
) -> TeamId | None:
    team1_id = _input_team_id(match.stage_item_input1)
    team2_id = _input_team_id(match.stage_item_input2)
    if team1_id is None or team2_id is None or team1_id == team2_id:
        return None
    playing_team_ids = {team1_id, team2_id}

    loser_candidates: set[TeamId] = set()
    feeder_match_ids = (
        match.stage_item_input1_winner_from_match_id,
        match.stage_item_input2_winner_from_match_id,
    )
    for feeder_id in feeder_match_ids:
        if feeder_id is None:
            continue
        feeder_match = matches_by_id.get(feeder_id)
        if feeder_match is None:
            continue

        loser_id = _loser_team_id(feeder_match)
        if (
            loser_id is not None
            and loser_id in active_team_ids
            and loser_id not in playing_team_ids
        ):
            loser_candidates.add(loser_id)

    candidates = loser_candidates or (active_team_ids - playing_team_ids)
    if not candidates:
        return None

    return min(candidates, key=lambda team_id: (referee_counts[team_id], team_id))


async def assign_referees_for_tournament(tournament_id: TournamentId) -> None:
    stages = await get_full_tournament_details(tournament_id)
    matches = [
        match
        for stage in stages
        for stage_item in stage.stage_items
        for round_ in stage_item.rounds
        for match in round_.matches
    ]
    matches_by_id: dict[MatchId, Match] = {match.id: match for match in matches}
    active_teams: list[FullTeamWithPlayers] = await get_teams_with_members(
        tournament_id, only_active_teams=True
    )
    active_team_ids = {team.id for team in active_teams}
    referee_counts: Counter[TeamId] = Counter(
        match.referee_team_id for match in matches if match.referee_team_id is not None
    )

    for match in sorted(matches, key=lambda item: (item.round_id, item.id)):
        if match.referee_team_id is not None:
            continue

        referee_team_id = choose_referee_team_id(
            match, matches_by_id, active_team_ids, referee_counts
        )
        if referee_team_id is None:
            continue
        await sql_set_referee_team_id(match.id, referee_team_id)
        referee_counts[referee_team_id] += 1
