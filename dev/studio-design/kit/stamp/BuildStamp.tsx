// The build stamp (rule 1): which main commit this studio stands on and how old it is, the seam PRs
// it carries, and the dataset. Red when main is older than 14 days. Click it for the health page.

import {Box, Card, Flex, Inline, Text} from '@sanity/ui'
import {useWorkspace} from 'sanity'

import {DEPLOYED_AT, MockedChip} from '../../mocks'
import {SEAMS} from '../baseline'
import {datasetLabel} from '../workspaces'
import {ageInDays, STALE_AFTER_DAYS, STAMP} from './stampInfo'

export const HEALTH_TOOL_NAME = 'design-health'

export function useStampFacts() {
  const workspace = useWorkspace()
  const age = ageInDays(STAMP.mainDate)
  const seamPrs = SEAMS.filter((s) => s.pr)
  return {
    age,
    stale: age > STALE_AFTER_DAYS,
    seamPrs,
    dataset: datasetLabel(workspace.dataset),
    healthHref: `${workspace.basePath}/${HEALTH_TOOL_NAME}`.replace('//', '/'),
  }
}

export function BuildStamp() {
  const facts = useStampFacts()
  return (
    <Box style={{position: 'fixed', left: 12, bottom: 12, zIndex: 300}}>
      <Card
        as="a"
        href={facts.healthHref}
        radius={2}
        padding={2}
        shadow={1}
        tone={facts.stale ? 'critical' : 'transparent'}
        data-testid="build-stamp"
        title="Build stamp. Open the health page."
        style={{textDecoration: 'none', display: 'block'}}
      >
        <Inline gap={2}>
          <Text size={0} weight="semibold" style={{color: 'var(--card-fg-color)'}}>
            main {STAMP.mainCommit}
          </Text>
          <Text size={0} style={{color: 'var(--card-muted-fg-color)'}}>
            {facts.age} {facts.age === 1 ? 'day' : 'days'} old
          </Text>
          <Text size={0} style={{color: 'var(--card-muted-fg-color)'}}>
            {facts.seamPrs.length
              ? `seams ${facts.seamPrs.map((s) => s.pr).join(', ')}`
              : 'no seam PRs'}
          </Text>
          <Text size={0} style={{color: 'var(--card-muted-fg-color)'}}>
            dataset: {facts.dataset}
          </Text>
        </Inline>
      </Card>
    </Box>
  )
}

/** The stamp in full, for the health page. */
export function StampDetails() {
  const facts = useStampFacts()
  const rows: [string, string][] = [
    ['Main commit', `${STAMP.mainCommit} (${STAMP.mainDate.slice(0, 10)}, ${facts.age} days old)`],
    [
      'Branch',
      `${STAMP.branch} at ${STAMP.head}${STAMP.dirty ? ', with uncommitted changes' : ''}`,
    ],
    [
      'Seam PRs',
      facts.seamPrs.length ? facts.seamPrs.map((s) => `${s.id} ${s.pr}`).join(', ') : 'None yet',
    ],
    ['Dataset', facts.dataset],
    ['Built', STAMP.builtAt],
    ['Proof string', STAMP.proof],
  ]
  return (
    <Card
      padding={3}
      radius={3}
      border
      tone={facts.stale ? 'critical' : 'default'}
      data-testid="stamp-details"
    >
      <Flex direction="column" gap={2}>
        {rows.map(([k, v]) => (
          <Flex key={k} gap={3}>
            <Box style={{width: 120, flex: 'none'}}>
              <Text size={1} muted>
                {k}
              </Text>
            </Box>
            <Text size={1}>{v}</Text>
          </Flex>
        ))}
        <Flex gap={3} align="center">
          <Box style={{width: 120, flex: 'none'}}>
            <Text size={1} muted>
              Deployed
            </Text>
          </Box>
          <Text size={1}>{DEPLOYED_AT.value ?? 'Not deployed'}</Text>
          <MockedChip value={DEPLOYED_AT} />
        </Flex>
        {facts.stale && (
          <Text size={1}>Main is older than {STALE_AFTER_DAYS} days. Run scripts/update.mts.</Text>
        )}
      </Flex>
    </Card>
  )
}
