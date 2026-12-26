import dayjs from 'dayjs';
import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { createPortal } from 'react-dom';
import { SWRResponse } from 'swr';

import { formatMatchInput1, formatMatchInput2 } from '@components/utils/match';
import { getMatchLookup, getStageItemLookup } from '@services/lookups';
import {
  MatchWithDetails,
  StageWithStageItems,
  StagesWithStageItemsResponse,
  Tournament,
} from '@openapi';

interface FlattenedMatch {
  match: MatchWithDetails;
  stageItemName: string;
  roundName: string;
  roundIndex: number;
  roundId: number;
}

function getTimestamp(match: MatchWithDetails): number | null {
  if (match.start_time == null) return null;
  const start = dayjs(match.start_time);
  return start.isValid() ? start.valueOf() : null;
}

function compareOptionalNumbers(left: number | null, right: number | null): number {
  if (left == null && right == null) return 0;
  if (left == null) return 1;
  if (right == null) return -1;
  return left - right;
}

export function flattenPhaseMatches(stage: StageWithStageItems): FlattenedMatch[] {
  const matches: FlattenedMatch[] = [];

  stage.stage_items.forEach((stageItem) => {
    stageItem.rounds.forEach((round, roundIndex) => {
      round.matches.forEach((match) => {
        matches.push({
          match,
          stageItemName: stageItem.name,
          roundName: round.name,
          roundIndex,
          roundId: round.id,
        });
      });
    });
  });

  return matches.sort((left, right) => {
    const leftTime = getTimestamp(left.match);
    const rightTime = getTimestamp(right.match);

    if (leftTime != null && rightTime != null && leftTime !== rightTime) {
      return leftTime - rightTime;
    }
    if (leftTime != null && rightTime == null) return -1;
    if (leftTime == null && rightTime != null) return 1;

    const stageItemComparison = left.stageItemName.localeCompare(right.stageItemName);
    if (stageItemComparison !== 0) return stageItemComparison;

    if (left.roundIndex !== right.roundIndex) return left.roundIndex - right.roundIndex;
    if (left.roundId !== right.roundId) return left.roundId - right.roundId;

    const positionComparison = compareOptionalNumbers(
      left.match.position_in_schedule,
      right.match.position_in_schedule,
    );
    if (positionComparison !== 0) return positionComparison;

    return left.match.id - right.match.id;
  });
}

function getPlannedTime(match: MatchWithDetails): string {
  if (match.start_time == null) return '';
  const start = dayjs(match.start_time);
  return start.isValid() ? start.format('HH:mm') : '';
}

function getCourtName(match: MatchWithDetails): string {
  if (match.court_id == null || match.court == null) return '';
  return match.court.id === match.court_id ? match.court.name : '';
}

function getRefereeName(match: MatchWithDetails): string {
  if (match.referee_team_id == null || match.referee_team == null) return '';
  return match.referee_team.id === match.referee_team_id ? match.referee_team.name : '';
}

const printStyles = `
@page {
  size: A4 portrait;
  margin: 7mm;
}

.match-report-print-root {
  display: none;
  width: 100%;
  font-family: Arial, Helvetica, sans-serif;
  color: #000;
  background: #fff;
  box-sizing: border-box;
}

@media print {
  html,
  body {
    width: 100%;
    margin: 0;
    padding: 0;
    background: #fff;
  }

  body > *:not(.match-report-print-root) {
    display: none !important;
  }

  .match-report-print-root {
    display: block !important;
    width: 100%;
  }

  .match-report-slip {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: calc((297mm - 14mm) / 3);
    min-height: calc((297mm - 14mm) / 3);
    box-sizing: border-box;
    overflow: hidden;
    break-inside: avoid-page;
    page-break-inside: avoid;
    padding: 2mm 2.5mm;
    border-bottom: 1px dashed #000;
    font-size: 8.5pt;
    line-height: 1.12;
  }

  .match-report-slip:nth-of-type(3n):not(:last-of-type) {
    break-after: page;
    page-break-after: always;
  }

  .match-report-slip:last-child {
    border-bottom: 0;
  }

  .match-report-header {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: baseline;
    gap: 3mm;
    border-bottom: 1px solid #000;
    padding-bottom: 1mm;
    flex: 0 0 auto;
    color: #000;
    background: #fff;
  }

  .match-report-tournament {
    font-size: 10pt;
    font-weight: 700;
  }

  .match-report-title {
    font-size: 13pt;
    font-weight: 900;
    text-align: center;
    white-space: nowrap;
  }

  .match-report-game {
    white-space: nowrap;
    font-weight: 700;
    text-align: right;
  }

  .match-report-meta {
    display: grid;
    grid-template-columns: 1.2fr 1.2fr 1fr 1fr;
    gap: 2mm;
    margin: 1.5mm 0;
    flex: 0 0 auto;
  }

  .match-report-field {
    min-width: 0;
  }

  .match-report-field-label {
    font-weight: 700;
  }

  .match-report-line {
    display: block;
    min-height: 4mm;
    border-bottom: 1px solid #000;
  }

  .match-report-score {
    width: 100%;
    border-collapse: collapse;
    flex: 0 0 auto;
  }

  .match-report-score th,
  .match-report-score td {
    border: 1px solid #000;
    padding: 0.8mm 1mm;
  }

  .match-report-score th {
    height: 7mm;
    font-weight: 700;
    text-align: left;
  }

  .match-report-score td {
    height: 16mm;
  }

  .match-report-score th:not(:first-child),
  .match-report-score td:not(:first-child) {
    text-align: center;
  }

  .match-report-score-team {
    min-width: 55%;
  }

  .match-report-checkbox {
    display: inline-block;
    width: 4mm;
    height: 4mm;
    margin: 0;
    border: 1px solid #000;
    appearance: none;
    -webkit-appearance: none;
  }

  .match-report-remarks {
    display: grid;
    grid-template-columns: 1.7fr 1fr;
    gap: 3mm;
    margin-top: 1.5mm;
    height: 22mm;
    max-height: 22mm;
    flex: 0 0 22mm;
    min-height: 22mm;
  }

  .match-report-remarks-box,
  .match-report-confirmation-box {
    min-height: 0;
    height: 100%;
    box-sizing: border-box;
  }

  .match-report-remarks-box {
    display: flex;
    flex-direction: column;
  }

  .match-report-confirmation-box {
    display: flex;
    flex-direction: column;
  }

  .match-report-remarks-box .match-report-line,
  .match-report-confirmation-box .match-report-line {
    flex: 1 1 0;
    min-height: 0;
  }

  .match-report-confirmation-box > div {
    display: flex;
    flex: 1 1 0;
    flex-direction: column;
    min-height: 0;
  }
}
`;

export function MatchReportPrint({
  tournament,
  stage,
  swrStagesResponse,
  open,
  onAfterPrint,
}: {
  tournament: Tournament;
  stage: StageWithStageItems;
  swrStagesResponse: SWRResponse<StagesWithStageItemsResponse>;
  open: boolean;
  onAfterPrint: () => void;
}) {
  const { t } = useTranslation();
  const matches = useMemo(() => flattenPhaseMatches(stage), [stage]);
  const stageItemsLookup = useMemo(
    () => getStageItemLookup(swrStagesResponse),
    [swrStagesResponse],
  );
  const matchesLookup = useMemo(() => getMatchLookup(swrStagesResponse), [swrStagesResponse]);

  useEffect(() => {
    if (!open) return;

    const handleAfterPrint = () => onAfterPrint();
    window.addEventListener('afterprint', handleAfterPrint);

    const frame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => window.print());
    });

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, [open, onAfterPrint]);

  if (!open) return null;

  return createPortal(
    <div className="match-report-print-root">
      <style>{printStyles}</style>
      {matches.map((item, index) => {
        const match = item.match;
        const team1 = formatMatchInput1(t, stageItemsLookup, matchesLookup, match);
        const team2 = formatMatchInput2(t, stageItemsLookup, matchesLookup, match);
        const setScoring = match.uses_set_scoring;

        return (
          <section className="match-report-slip" key={match.id}>
            <header className="match-report-header">
              <div className="match-report-tournament">{tournament.name}</div>
              <div className="match-report-title">{t('match_report_title')}</div>
              <div className="match-report-game">
                {t('phase_label')}: {stage.name} · {t('game_number_label')}: {index + 1}
              </div>
            </header>

            <div className="match-report-meta">
              <div className="match-report-field">
                <span className="match-report-field-label">{t('stage_item_label')}: </span>
                {item.stageItemName}
              </div>
              <div className="match-report-field">
                <span className="match-report-field-label">{t('round_label')}: </span>
                {item.roundName || t('no_round_title')}
              </div>
              <div className="match-report-field">
                <span className="match-report-field-label">{t('planned_time_label')}: </span>
                <span className="match-report-line">{getPlannedTime(match)}</span>
              </div>
              <div className="match-report-field">
                <span className="match-report-field-label">{t('court_label')}: </span>
                <span className="match-report-line">{getCourtName(match)}</span>
              </div>
            </div>

            <table className="match-report-score">
              <thead>
                <tr>
                  <th className="match-report-score-team">{t('team_title')}</th>
                  {setScoring ? (
                    <>
                      <th>{t('set1_score_label')}</th>
                      <th>{t('set2_score_label')}</th>
                    </>
                  ) : (
                    <th>{t('result_label')}</th>
                  )}
                  <th>{t('winner_label')}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{team1}</td>
                  {setScoring ? (
                    <>
                      <td>&nbsp;</td>
                      <td>&nbsp;</td>
                    </>
                  ) : (
                    <td>&nbsp;</td>
                  )}
                  <td>
                    <input type="checkbox" className="match-report-checkbox" />
                  </td>
                </tr>
                <tr>
                  <td>{team2}</td>
                  {setScoring ? (
                    <>
                      <td>&nbsp;</td>
                      <td>&nbsp;</td>
                    </>
                  ) : (
                    <td>&nbsp;</td>
                  )}
                  <td>
                    <input type="checkbox" className="match-report-checkbox" />
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="match-report-remarks">
              <div className="match-report-remarks-box">
                <span className="match-report-field-label">{t('remarks_label')}</span>
                <span className="match-report-line">&nbsp;</span>
                <span className="match-report-line">&nbsp;</span>
              </div>
              <div className="match-report-confirmation-box">
                <div className="match-report-field-label">
                  {t('referee_label')}:
                  <span className="match-report-line">{getRefereeName(match)}</span>
                </div>
                <div>
                  {t('referee_confirmation_label')}:{' '}
                  <span className="match-report-line">&nbsp;</span>
                </div>
                <div>
                  {t('signature_label')}: <span className="match-report-line">&nbsp;</span>
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>,
    document.body,
  );
}
