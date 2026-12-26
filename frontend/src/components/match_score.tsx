import { Table, Text } from '@mantine/core';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { MatchWithDetails } from '@openapi';

interface MatchScoreProps {
  match: MatchWithDetails;
  team1Name: string;
  team2Name: string;
  fallback: ReactNode;
  compact?: boolean;
}

export function MatchScore({
  match,
  team1Name,
  team2Name,
  fallback,
  compact = false,
}: MatchScoreProps) {
  const { t } = useTranslation();

  if (!match.uses_set_scoring) {
    return <>{fallback}</>;
  }

  const rows = [
    {
      label: t('set1_score_label'),
      team1Score: match.stage_item_input1_set1_score,
      team2Score: match.stage_item_input2_set1_score,
    },
    {
      label: t('set2_score_label'),
      team1Score: match.stage_item_input1_set2_score,
      team2Score: match.stage_item_input2_set2_score,
    },
  ];

  return (
    <div style={{ width: '100%', maxWidth: '100%', overflow: 'hidden' }}>
      <Table
        layout="fixed"
        withRowBorders
        verticalSpacing={compact ? 4 : 6}
        style={{ tableLayout: 'fixed', width: '100%' }}
      >
        <Table.Thead>
          <Table.Tr>
            <Table.Th style={{ width: compact ? '4.5rem' : '5.5rem' }} />
            <Table.Th ta="center" p={compact ? 4 : 6}>
              <Text size={compact ? 'xs' : 'sm'} fw={700} truncate="end" title={team1Name}>
                {team1Name}
              </Text>
            </Table.Th>
            <Table.Th ta="center" p={compact ? 4 : 6}>
              <Text size={compact ? 'xs' : 'sm'} fw={700} truncate="end" title={team2Name}>
                {team2Name}
              </Text>
            </Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map((row) => (
            <Table.Tr key={row.label}>
              <Table.Td fw={600} p={compact ? 4 : 6}>
                {row.label}
              </Table.Td>
              <Table.Td ta="center" fw={600} p={compact ? 4 : 6}>
                {row.team1Score ?? '-'}
              </Table.Td>
              <Table.Td ta="center" fw={600} p={compact ? 4 : 6}>
                {row.team2Score ?? '-'}
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </div>
  );
}
