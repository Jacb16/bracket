import { showNotification } from '@mantine/notifications';

import { MatchBody, MatchCreateBodyFrontend, MatchRescheduleBody } from '@openapi';
import { createAxios, handleRequestError } from './adapter';

type SetScoreField =
  | 'stage_item_input1_set1_score'
  | 'stage_item_input2_set1_score'
  | 'stage_item_input1_set2_score'
  | 'stage_item_input2_set2_score';

type MatchUpdateBody = Omit<MatchBody, SetScoreField> & Partial<Pick<MatchBody, SetScoreField>>;

export async function createMatch(tournament_id: number, match: MatchCreateBodyFrontend) {
  return createAxios()
    .post(`tournaments/${tournament_id}/matches`, match)
    .catch((response: any) => handleRequestError(response));
}

export async function deleteMatch(tournament_id: number, match_id: number) {
  return createAxios()
    .delete(`tournaments/${tournament_id}/matches/${match_id}`)
    .catch((response: any) => handleRequestError(response));
}

export async function updateMatch(tournament_id: number, match_id: number, match: MatchUpdateBody) {
  return createAxios()
    .put(`tournaments/${tournament_id}/matches/${match_id}`, match)
    .catch((response: any) => handleRequestError(response));
}

export async function resetMatchResult(tournament_id: number, match_id: number) {
  return createAxios()
    .post(`tournaments/${tournament_id}/matches/${match_id}/reset_result`)
    .catch((response: any) => handleRequestError(response));
}

export async function rescheduleMatch(
  tournament_id: number,
  match_id: number,
  match: MatchRescheduleBody,
) {
  return createAxios()
    .post(`tournaments/${tournament_id}/matches/${match_id}/reschedule`, match)
    .catch((response: any) => handleRequestError(response))
    .then((response: any) => {
      if (response != null && response.status === 200) {
        showNotification({
          color: 'green',
          title: 'Successfully rescheduled match',
          message: '',
        });
      }
    });
}

export async function scheduleMatches(tournament_id: number) {
  return createAxios()
    .post(`tournaments/${tournament_id}/schedule_matches`)
    .catch((response: any) => handleRequestError(response));
}
