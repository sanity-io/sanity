// Small pieces every Releases view shares: state badges, status labels, the prototype clock.
import {Badge, Box, Button, Card, Flex, Text} from '@sanity/ui'

import {
  byDimension,
  definitionsOf,
  type ReleaseState,
  type Status,
  STATE_WORDS,
  type VariantDefinition,
} from '../_mock-lake/releases/contract'
import {type Workspace} from '../_mock-lake/releases/fixtures'
import {reset, setNow} from '../_mock-lake/releases/mockLake'
import {Callout, ToolCard} from '../shell/ui'
import {formatTime} from './useReleases'

const STATE_TONE: Record<ReleaseState, 'positive' | 'primary' | 'caution' | 'default'> = {
  planning: 'caution',
  armed: 'primary',
  live: 'positive',
  ended: 'default',
  settling: 'primary',
  settled: 'default',
  archived: 'default',
}

export function StateBadge({state}: {state: ReleaseState}) {
  return <Badge tone={STATE_TONE[state]}>{STATE_WORDS[state]}</Badge>
}

/** today / OB / GA / new / CL, next to anything the mock shows that does not exist yet. */
export function StatusLabel({status}: {status: Status}) {
  return (
    <Badge
      tone={status === 'today' ? 'positive' : status.includes('CL') ? 'critical' : 'caution'}
      fontSize={0}
    >
      {status}
    </Badge>
  )
}

const DIMENSION_WORDS: Record<string, string> = {
  locale: 'Locale',
  market: 'Market',
  campaign: 'Campaign',
  audience: 'Audience',
  experiment: 'Test arm',
}

/**
 * Multi-variant (MV): one badge per definition in a composed version, naming its dimension. The version title already
 * names the values ("Deutsch · Loyal customers"); the badges say what kind each one is.
 */
export function DefinitionSet({
  ids,
  definitions,
}: {
  ids: string[]
  definitions: VariantDefinition[]
}) {
  return (
    <>
      {definitionsOf(ids, definitions)
        .sort(byDimension)
        .map((d) => (
          <Badge key={d.id} fontSize={0} title={`${d.dimension}: ${d.value}`}>
            {DIMENSION_WORDS[d.dimension] ?? d.dimension}
          </Badge>
        ))}
    </>
  )
}

const DAY = 86_400_000
const shift = (iso: string, days: number) =>
  new Date(new Date(iso).getTime() + days * DAY).toISOString()

/**
 * Prototype control: the server's timers only move when this clock moves. A small card at the end of each page, labelled
 * so nobody reads it as product (Figma 41:2 leaves it out of the screens).
 */
export function PrototypeClock({workspace, now}: {workspace: Workspace; now: string}) {
  const step = (days: number, text: string) => (
    <Button
      mode="ghost"
      fontSize={1}
      padding={2}
      text={text}
      onClick={() => setNow(workspace, shift(now, days))}
    />
  )
  return (
    <ToolCard>
      <Card tone="caution" paddingX={4} paddingY={3}>
        <Flex align="center" gap={2} wrap="wrap">
          <Text size={1} weight="semibold">
            Prototype clock
          </Text>
          <Text size={1} muted>
            {formatTime(now)} UTC
          </Text>
          <Box flex={1} />
          {step(1, '+1 day')}
          {step(7, '+1 week')}
          {step(30, '+1 month')}
          <Button
            mode="bleed"
            fontSize={1}
            padding={2}
            text="Reset"
            onClick={() => reset(workspace)}
          />
        </Flex>
      </Card>
    </ToolCard>
  )
}

/**
 * D12: Releases on Growth is a preview, 3 open at a time. Shown on the overview and on New release; when the plan is
 * full it is the upsell. The limit itself is enforced by the rules.
 */
export function PlanCard({open, limit, full}: {open: number; limit: number; full: boolean}) {
  return (
    <Callout
      title={full ? 'All open releases are in use' : `${open} of ${limit} open releases`}
      badge={<Badge tone={full ? 'caution' : 'default'}>Growth preview</Badge>}
    >
      {full
        ? `Releases on Growth is a preview: ${limit} open at a time. Publish, finish or archive one to start another. Enterprise has no limit, and adds campaigns and tests.`
        : `Releases on Growth is a preview: ${limit} open at a time, to publish together (a new language, a scheduled publish). Enterprise has no limit.`}
    </Callout>
  )
}
