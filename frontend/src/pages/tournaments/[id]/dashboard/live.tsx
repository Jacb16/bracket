import { Badge, Card, Container, Grid, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { DoubleHeader, getTournamentHeadTitle } from '@components/dashboard/layout';
import { MatchScore } from '@components/match_score';
import { Time } from '@components/utils/datetime';
import {
  formatMatchInput1,
  formatMatchInput2,
  formatMatchScoreForTeam,
  isMatchHappening,
  isMatchInTheFuture,
} from '@components/utils/match';
import { responseIsValid, setTitle } from '@components/utils/util';
import { Court, MatchWithDetails, StageWithStageItems } from '@openapi';
import { getCourtsLive, getStagesLive } from '@services/adapter';
import { getTournamentResponseByEndpointName } from '@services/dashboard';
import { getMatchLookup, getStageItemLookup, stringToColour } from '@services/lookups';

type MatchEntry = {
  match: MatchWithDetails;
  stageItem: StageWithStageItems['stage_items'][number];
};

function WhistleIcon() {
  return (
    <svg
      aria-label="Schiedsgericht"
      height="16"
      viewBox="0 0 24 24"
      width="16"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    >
      <circle cx="8" cy="15" r="5" />
      <path d="M13 10h7l-2 5h-7" />
      <path d="M17 5v-2M21 7l2-2" />
    </svg>
  );
}

function Referee({ name, maxWidth = '12rem' }: { name: string | undefined; maxWidth?: string }) {
  const { t } = useTranslation();
  return (
    <Group gap={5} wrap="nowrap" style={{ color: 'var(--mantine-color-text)', maxWidth }}>
      <WhistleIcon />
      <Text size="sm" fw={600} truncate="end">
        {name ?? t('referee_unassigned')}
      </Text>
    </Group>
  );
}

function StageItemBadge({ entry }: { entry: MatchEntry }) {
  return (
    <Badge
      color={stringToColour(`${entry.stageItem.id}`)}
      variant="light"
      size="sm"
      style={{ flexShrink: 0 }}
    >
      {entry.stageItem.name}
    </Badge>
  );
}

function MatchCard({
  entry,
  court,
  stageItemsLookup,
  matchesLookup,
  current,
  showScore,
  compact = false,
  showCourt = true,
}: {
  entry: MatchEntry;
  court: Court | null;
  stageItemsLookup: any;
  matchesLookup: any;
  current: boolean;
  showScore: boolean;
  compact?: boolean;
  showCourt?: boolean;
}) {
  const { t } = useTranslation();
  const { match } = entry;

  if (compact && !showScore) {
    return (
      <Card withBorder radius="sm" p="6px">
        <Group wrap="nowrap" gap="xs">
          <Badge variant="outline" size="sm" style={{ flexShrink: 0 }}>
            {match.start_time != null ? <Time datetime={match.start_time} /> : null}
          </Badge>
          <StageItemBadge entry={entry} />
          <Text size="sm" truncate="end" style={{ flex: 1 }}>
            {formatMatchInput1(t, stageItemsLookup, matchesLookup, match)} {' - '}
            {formatMatchInput2(t, stageItemsLookup, matchesLookup, match)}
          </Text>
          <Referee name={match.referee_team?.name} maxWidth="11rem" />
          {current ? <Badge color="teal">{t('live_dashboard_current_match')}</Badge> : null}
        </Group>
      </Card>
    );
  }

  return (
    <Card withBorder radius="md" p="xs">
      <Group justify="space-between" mb={compact ? 2 : 4}>
        {showCourt ? (
          <Text fw={700} size="sm">
            {court?.name ?? t('live_dashboard_unknown_court')}
          </Text>
        ) : null}
        <Group gap="xs">
          {current ? <Badge color="teal">{t('live_dashboard_current_match')}</Badge> : null}
          <Badge variant="outline" size="sm">
            {match.start_time != null ? <Time datetime={match.start_time} /> : null}
          </Badge>
        </Group>
      </Group>
      <MatchScore
        match={match}
        team1Name={formatMatchInput1(t, stageItemsLookup, matchesLookup, match)}
        team2Name={formatMatchInput2(t, stageItemsLookup, matchesLookup, match)}
        compact={compact}
        fallback={
          <>
            <Grid>
              <Grid.Col span="auto">
                <Text size="sm" lineClamp={1}>
                  {formatMatchInput1(t, stageItemsLookup, matchesLookup, match)}
                </Text>
              </Grid.Col>
              {showScore ? (
                <Grid.Col span="content">
                  <Text fw={700} size="sm">
                    {formatMatchScoreForTeam(match, 0)}
                  </Text>
                </Grid.Col>
              ) : null}
            </Grid>
            <Grid>
              <Grid.Col span="auto">
                <Text size="sm" lineClamp={1}>
                  {formatMatchInput2(t, stageItemsLookup, matchesLookup, match)}
                </Text>
              </Grid.Col>
              {showScore ? (
                <Grid.Col span="content">
                  <Text fw={700} size="sm">
                    {formatMatchScoreForTeam(match, 1)}
                  </Text>
                </Grid.Col>
              ) : null}
            </Grid>
          </>
        }
      />
      <Group justify="space-between" mt={4}>
        <Referee name={match.referee_team?.name} />
        <StageItemBadge entry={entry} />
      </Group>
    </Card>
  );
}

export default function LiveDashboardPage() {
  const { t } = useTranslation();
  const tournamentDataFull = getTournamentResponseByEndpointName();
  const tournamentValid = !React.isValidElement(tournamentDataFull);
  const tournamentId = tournamentValid ? tournamentDataFull.id : null;
  const swrStagesResponse = getStagesLive(tournamentId, 10_000);
  const swrCourtsResponse = getCourtsLive(tournamentId, 10_000);

  if (!tournamentValid) {
    return tournamentDataFull;
  }

  setTitle(getTournamentHeadTitle(tournamentDataFull));

  if (!responseIsValid(swrStagesResponse) || !responseIsValid(swrCourtsResponse)) {
    return null;
  }

  const stageItemsLookup = getStageItemLookup(swrStagesResponse);
  const matchesLookup = getMatchLookup(swrStagesResponse);
  const matches = Object.values(matchesLookup) as MatchEntry[];
  const completedMatches = matches
    .filter(({ match }) => match.start_time != null && match.has_result)
    .sort((a, b) => Date.parse(b.match.start_time ?? '') - Date.parse(a.match.start_time ?? ''))
    .slice(0, 5);

  const upcomingByCourt = (swrCourtsResponse.data?.data ?? []).map((court) => {
    const scheduledMatches = matches
      .filter(
        ({ match }) => match.court_id === court.id && match.start_time != null && !match.has_result,
      )
      .sort((a, b) => Date.parse(a.match.start_time ?? '') - Date.parse(b.match.start_time ?? ''));
    const currentMatch = scheduledMatches.find(({ match }) => isMatchHappening(match));
    const futureMatches = scheduledMatches
      .filter(({ match }) => isMatchInTheFuture(match))
      .slice(0, 4);

    return {
      court,
      matches: currentMatch == null ? futureMatches : [currentMatch, ...futureMatches],
    };
  });

  return (
    <>
      <DoubleHeader tournamentData={tournamentDataFull} />
      <Container
        fluid
        px="md"
        style={{ height: 'calc(100dvh - 4rem)', overflow: 'hidden', paddingTop: '0.75rem' }}
      >
        <Group justify="space-between" mb="md">
          <Title order={2}>{t('live_dashboard_title')}</Title>
          <Text size="sm" c="dimmed">
            {t('live_dashboard_refresh_notice')}
          </Text>
        </Group>
        <Grid gutter="md">
          <Grid.Col span={{ base: 12, md: 4 }}>
            <Stack gap="xs">
              <Title order={3}>{t('live_dashboard_results_title')}</Title>
              {completedMatches.length > 0 ? (
                completedMatches.map((entry) => (
                  <MatchCard
                    key={entry.match.id}
                    entry={entry}
                    court={entry.match.court}
                    stageItemsLookup={stageItemsLookup}
                    matchesLookup={matchesLookup}
                    current={false}
                    showScore
                    compact
                  />
                ))
              ) : (
                <Text c="dimmed">{t('live_dashboard_no_results')}</Text>
              )}
            </Stack>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 8 }}>
            <Stack gap="xs">
              <Title order={3}>{t('live_dashboard_upcoming_title')}</Title>
              <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="md">
                {upcomingByCourt.map(({ court, matches: courtMatches }) => (
                  <Card key={court.id} withBorder radius="md" p="sm">
                    <Title order={4} mb="xs">
                      {court.name}
                    </Title>
                    <Stack gap="xs">
                      {courtMatches.length > 0 ? (
                        courtMatches.map((entry) => (
                          <MatchCard
                            key={entry.match.id}
                            entry={entry}
                            court={court}
                            stageItemsLookup={stageItemsLookup}
                            matchesLookup={matchesLookup}
                            current={isMatchHappening(entry.match)}
                            showScore={isMatchHappening(entry.match)}
                            compact
                            showCourt={false}
                          />
                        ))
                      ) : (
                        <Text c="dimmed">{t('live_dashboard_empty_court')}</Text>
                      )}
                    </Stack>
                  </Card>
                ))}
              </SimpleGrid>
            </Stack>
          </Grid.Col>
        </Grid>
      </Container>
    </>
  );
}
