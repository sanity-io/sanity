// Small pieces every Releases view shares: state badges, status labels, the prototype clock.
import {LockIcon} from '@sanity/icons/Lock'
import {Badge, Box, Button, Card, Flex, Stack, Text} from '@sanity/ui'

import {type ReleaseState, type Status, STATE_WORDS} from '../_mock-lake/releases/contract'
import {type Workspace} from '../_mock-lake/releases/fixtures'
import {reset, setNow} from '../_mock-lake/releases/mockLake'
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

const DAY = 86_400_000
const shift = (iso: string, days: number) =>
  new Date(new Date(iso).getTime() + days * DAY).toISOString()

/** Prototype control: the server's timers only move when this clock moves. Labelled so nobody reads it as product. */
export function PrototypeClock({workspace, now}: {workspace: Workspace; now: string}) {
  return (
    <Card padding={2} radius={2} tone="caution" border>
      <Flex align="center" gap={2} wrap="wrap">
        <Text size={1} weight="medium">
          Prototype clock
        </Text>
        <Text size={1} muted>
          {formatTime(now)} UTC
        </Text>
        <Button
          mode="ghost"
          fontSize={1}
          padding={2}
          text="+1 day"
          onClick={() => setNow(workspace, shift(now, 1))}
        />
        <Button
          mode="ghost"
          fontSize={1}
          padding={2}
          text="+1 week"
          onClick={() => setNow(workspace, shift(now, 7))}
        />
        <Button
          mode="ghost"
          fontSize={1}
          padding={2}
          text="+1 month"
          onClick={() => setNow(workspace, shift(now, 30))}
        />
        <Button
          mode="bleed"
          fontSize={1}
          padding={2}
          text="Reset"
          onClick={() => reset(workspace)}
        />
      </Flex>
    </Card>
  )
}

/**
 * D12: Releases on Growth is a preview, 3 open at a time. Shown on the overview and on New release; when the plan is
 * full it is the upsell (same look as Localization's UpsellCard). The limit itself is enforced by the rules.
 */
export function PlanCard({open, limit, full}: {open: number; limit: number; full: boolean}) {
  return (
    <Card padding={3} radius={2} border tone={full ? 'primary' : 'transparent'}>
      <Flex gap={3} align="flex-start">
        <Box paddingTop={1}>
          <Text size={1}>
            <LockIcon />
          </Text>
        </Box>
        <Stack gap={2} flex={1}>
          <Flex gap={2} align="center">
            <Text size={1} weight="semibold">
              {full ? 'All open releases are in use' : `${open} of ${limit} open releases`}
            </Text>
            <Badge>new</Badge>
          </Flex>
          <Text size={1} muted>
            {full
              ? `Releases on Growth is a preview: ${limit} open at a time. Publish, finish or archive one to start another. Enterprise has no limit, and adds campaigns and tests.`
              : `Releases on Growth is a preview: ${limit} open at a time, to publish together (a new language, a scheduled publish). Enterprise has no limit.`}
          </Text>
        </Stack>
      </Flex>
    </Card>
  )
}
