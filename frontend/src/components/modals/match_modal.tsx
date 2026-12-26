import {
  Button,
  Center,
  Checkbox,
  Divider,
  Grid,
  Modal,
  NumberInput,
  Select,
  Text,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SWRResponse } from 'swr';

import DeleteButton from '@components/buttons/delete';
import { formatMatchInput1, formatMatchInput2 } from '@components/utils/match';
import { TournamentMinimal } from '@components/utils/tournament';
import {
  MatchWithDetails,
  RoundWithMatches,
  StagesWithStageItemsResponse,
  TeamsWithPlayersResponse,
} from '@openapi';
import { getTeams } from '@services/adapter';
import { getMatchLookup, getStageItemLookup } from '@services/lookups';
import { deleteMatch, resetMatchResult, updateMatch } from '@services/match';

function MatchDeleteButton({
  tournamentData,
  match,
  swrStagesResponse,
  swrUpcomingMatchesResponse,
}: {
  tournamentData: TournamentMinimal;
  match: MatchWithDetails;
  swrStagesResponse: SWRResponse<StagesWithStageItemsResponse>;
  swrUpcomingMatchesResponse: SWRResponse | null;
}) {
  const { t } = useTranslation();
  return (
    <DeleteButton
      fullWidth
      onClick={async () => {
        await deleteMatch(tournamentData.id, match.id);
        await swrStagesResponse.mutate();
        if (swrUpcomingMatchesResponse != null) await swrUpcomingMatchesResponse.mutate();
      }}
      style={{ marginTop: '1rem' }}
      size="sm"
      title={t('remove_match_button')}
    />
  );
}

function MatchModalForm({
  tournamentData,
  match,
  swrStagesResponse,
  swrUpcomingMatchesResponse,
  swrTeamsResponse,
  setOpened,
  round,
}: {
  tournamentData: TournamentMinimal;
  match: MatchWithDetails | null;
  swrStagesResponse: SWRResponse<StagesWithStageItemsResponse>;
  swrUpcomingMatchesResponse: SWRResponse | null;
  swrTeamsResponse: SWRResponse<TeamsWithPlayersResponse>;
  setOpened: any;
  round: RoundWithMatches | null;
}) {
  if (match == null) {
    return null;
  }

  const { t } = useTranslation();
  const playingTeamIds = [
    match.stage_item_input1?.team_id,
    match.stage_item_input2?.team_id,
  ].filter((teamId): teamId is number => teamId != null);
  const form = useForm({
    initialValues: {
      stage_item_input1_score: match.stage_item_input1_score,
      stage_item_input2_score: match.stage_item_input2_score,
      stage_item_input1_set1_score: match.stage_item_input1_set1_score,
      stage_item_input2_set1_score: match.stage_item_input2_set1_score,
      stage_item_input1_set2_score: match.stage_item_input1_set2_score,
      stage_item_input2_set2_score: match.stage_item_input2_set2_score,
      referee_team_id: match.referee_team_id == null ? null : `${match.referee_team_id}`,
      custom_duration_minutes: match.custom_duration_minutes,
      custom_margin_minutes: match.custom_margin_minutes,
    },

    validate: {
      stage_item_input1_score: (value) => (value >= 0 ? null : t('negative_score_validation')),
      stage_item_input2_score: (value) => (value >= 0 ? null : t('negative_score_validation')),
      stage_item_input1_set1_score: (value) =>
        value == null || value >= 0 ? null : t('negative_score_validation'),
      stage_item_input2_set1_score: (value) =>
        value == null || value >= 0 ? null : t('negative_score_validation'),
      stage_item_input1_set2_score: (value) =>
        value == null || value >= 0 ? null : t('negative_score_validation'),
      stage_item_input2_set2_score: (value) =>
        value == null || value >= 0 ? null : t('negative_score_validation'),
      referee_team_id: (value) =>
        value == null || !playingTeamIds.includes(Number(value))
          ? null
          : t('referee_playing_team_validation'),
      custom_duration_minutes: (value) =>
        value == null || value >= 0 ? null : t('negative_match_duration_validation'),
      custom_margin_minutes: (value) =>
        value == null || value >= 0 ? null : t('negative_match_margin_validation'),
    },
  });

  const [customDurationEnabled, setCustomDurationEnabled] = useState(
    match.custom_duration_minutes != null,
  );
  const [customMarginEnabled, setCustomMarginEnabled] = useState(
    match.custom_margin_minutes != null,
  );

  const stageItemsLookup = getStageItemLookup(swrStagesResponse);
  const matchesLookup = getMatchLookup(swrStagesResponse);

  const team1Name = formatMatchInput1(t, stageItemsLookup, matchesLookup, match);
  const team2Name = formatMatchInput2(t, stageItemsLookup, matchesLookup, match);
  const teams = swrTeamsResponse.data?.data.teams ?? [];
  const refereeTeams = [
    ...(match.referee_team != null && !teams.some((team) => team.id === match.referee_team?.id)
      ? [match.referee_team]
      : []),
    ...teams,
  ]
    .filter((team) => team.active || team.id === match.referee_team_id)
    .map((team) => ({
      value: `${team.id}`,
      label: team.name,
      disabled: playingTeamIds.includes(team.id) && team.id !== match.referee_team_id,
    }));

  return (
    <>
      <form
        onSubmit={form.onSubmit(async (values) => {
          const updatedMatch = {
            id: match.id,
            round_id: match.round_id,
            stage_item_input1_score: values.stage_item_input1_score,
            stage_item_input2_score: values.stage_item_input2_score,
            referee_team_id: values.referee_team_id == null ? null : Number(values.referee_team_id),
            court_id: match.court_id || null,
            custom_duration_minutes: customDurationEnabled ? values.custom_duration_minutes : null,
            custom_margin_minutes: customMarginEnabled ? values.custom_margin_minutes : null,
            ...(match.uses_set_scoring
              ? {
                  stage_item_input1_set1_score: values.stage_item_input1_set1_score ?? null,
                  stage_item_input2_set1_score: values.stage_item_input2_set1_score ?? null,
                  stage_item_input1_set2_score: values.stage_item_input1_set2_score ?? null,
                  stage_item_input2_set2_score: values.stage_item_input2_set2_score ?? null,
                }
              : {}),
          };
          await updateMatch(tournamentData.id, match.id, updatedMatch);
          await swrStagesResponse.mutate();
          if (swrUpcomingMatchesResponse != null) await swrUpcomingMatchesResponse.mutate();
          setOpened(false);
        })}
      >
        {match.uses_set_scoring ? (
          <>
            <Text size="sm" c="dimmed" mt="lg">
              {t('set_score_help', { minutes_per_set: match.duration_minutes / 2 })}
            </Text>
            <Grid mt="xs">
              <Grid.Col span={6}>
                <NumberInput
                  label={`${t('set1_score_label')} — ${team1Name}`}
                  min={0}
                  {...form.getInputProps('stage_item_input1_set1_score')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <NumberInput
                  label={`${t('set1_score_label')} — ${team2Name}`}
                  min={0}
                  {...form.getInputProps('stage_item_input2_set1_score')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <NumberInput
                  label={`${t('set2_score_label')} — ${team1Name}`}
                  min={0}
                  {...form.getInputProps('stage_item_input1_set2_score')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <NumberInput
                  label={`${t('set2_score_label')} — ${team2Name}`}
                  min={0}
                  {...form.getInputProps('stage_item_input2_set2_score')}
                />
              </Grid.Col>
            </Grid>
          </>
        ) : (
          <>
            <NumberInput
              withAsterisk
              label={`${t('score_of_label')} ${team1Name}`}
              placeholder={`${t('score_of_label')} ${team1Name}`}
              {...form.getInputProps('stage_item_input1_score')}
            />
            <NumberInput
              withAsterisk
              mt="lg"
              label={`${t('score_of_label')} ${team2Name}`}
              placeholder={`${t('score_of_label')} ${team2Name}`}
              {...form.getInputProps('stage_item_input2_score')}
            />
          </>
        )}
        <Select
          mt="lg"
          searchable
          allowDeselect={false}
          label={t('referee_label')}
          placeholder={t('referee_select_placeholder')}
          data={refereeTeams}
          {...form.getInputProps('referee_team_id')}
        />
        {match.referee_team_id != null && playingTeamIds.includes(match.referee_team_id) ? (
          <Text c="red" size="sm" mt="xs">
            {t('referee_conflict_label')}
          </Text>
        ) : null}
        <Divider mt="lg" />

        <Text size="sm" mt="lg">
          {t('custom_match_duration_label')}
        </Text>
        <Grid align="center">
          <Grid.Col span={{ sm: 8 }}>
            <NumberInput
              disabled={!customDurationEnabled}
              rightSection={<Text>{t('minutes')}</Text>}
              placeholder={`${match.duration_minutes}`}
              rightSectionWidth={92}
              {...form.getInputProps('custom_duration_minutes')}
            />
          </Grid.Col>
          <Grid.Col span={{ sm: 4 }}>
            <Center>
              <Checkbox
                checked={customDurationEnabled}
                label={t('customize_checkbox_label')}
                onChange={(event) => {
                  setCustomDurationEnabled(event.currentTarget.checked);
                }}
              />
            </Center>
          </Grid.Col>
        </Grid>

        <Text size="sm" mt="lg">
          {t('custom_match_margin_label')}
        </Text>
        <Grid align="center">
          <Grid.Col span={{ sm: 8 }}>
            <NumberInput
              disabled={!customMarginEnabled}
              placeholder={`${match.margin_minutes}`}
              rightSection={<Text>{t('minutes')}</Text>}
              rightSectionWidth={92}
              {...form.getInputProps('custom_margin_minutes')}
            />
          </Grid.Col>
          <Grid.Col span={{ sm: 4 }}>
            <Center>
              <Checkbox
                checked={customMarginEnabled}
                label={t('customize_checkbox_label')}
                onChange={(event) => {
                  setCustomMarginEnabled(event.currentTarget.checked);
                }}
              />
            </Center>
          </Grid.Col>
        </Grid>

        <Button fullWidth style={{ marginTop: 20 }} color="green" type="submit">
          {t('save_button')}
        </Button>
      </form>
      <Button
        fullWidth
        variant="outline"
        color="orange"
        style={{ marginTop: '0.75rem' }}
        size="sm"
        disabled={
          match.uses_set_scoring
            ? match.stage_item_input1_set1_score == null &&
              match.stage_item_input2_set1_score == null &&
              match.stage_item_input1_set2_score == null &&
              match.stage_item_input2_set2_score == null
            : match.stage_item_input1_score === 0 && match.stage_item_input2_score === 0
        }
        onClick={async () => {
          await resetMatchResult(tournamentData.id, match.id);
          await swrStagesResponse.mutate();
          if (swrUpcomingMatchesResponse != null) await swrUpcomingMatchesResponse.mutate();
          setOpened(false);
        }}
      >
        {t('reset_match_result_button')}
      </Button>
      {round && round.is_draft && (
        <MatchDeleteButton
          swrStagesResponse={swrStagesResponse}
          swrUpcomingMatchesResponse={swrUpcomingMatchesResponse}
          tournamentData={tournamentData}
          match={match}
        />
      )}
    </>
  );
}

export default function MatchModal({
  tournamentData,
  match,
  swrStagesResponse,
  swrUpcomingMatchesResponse,
  opened,
  setOpened,
  round,
}: {
  tournamentData: TournamentMinimal;
  match: MatchWithDetails | null;
  swrStagesResponse: SWRResponse<StagesWithStageItemsResponse>;
  swrUpcomingMatchesResponse: SWRResponse | null;
  opened: boolean;
  setOpened: any;
  round: RoundWithMatches | null;
}) {
  const { t } = useTranslation();
  const swrTeamsResponse = getTeams(tournamentData.id);

  return (
    <>
      <Modal opened={opened} onClose={() => setOpened(false)} title={t('edit_match_modal_title')}>
        <MatchModalForm
          key={match?.id ?? 'empty'}
          swrStagesResponse={swrStagesResponse}
          swrUpcomingMatchesResponse={swrUpcomingMatchesResponse}
          swrTeamsResponse={swrTeamsResponse}
          tournamentData={tournamentData}
          match={match}
          setOpened={setOpened}
          round={round}
        />
      </Modal>
    </>
  );
}
