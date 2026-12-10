// R-T5 · Overview and planning: "What's happening across all releases?" One row per release, grouped live → scheduled
// → planning → done, with a window bar on a shared time axis. Old-model releases list in the same table (one id space).
import {Box, Card, Flex, Heading, Stack, Text} from '@sanity/ui'
import {useRouter} from 'sanity/router'

import {
  canOpenAnother,
  KIND_WORDS,
  openCount,
  PLAN_LIMITS,
  plainSentence,
  type Release,
  type ReleaseState,
  resolveMembers,
  windowOf,
} from '../_mock-lake/releases/contract'
import {type Workspace} from '../_mock-lake/releases/fixtures'
import {PlanCard, PrototypeClock, StateBadge} from './parts'
import {formatDate, useReleases} from './useReleases'

const GROUPS: {title: string; states: ReleaseState[]}[] = [
  {title: 'Live', states: ['live']},
  {title: 'Scheduled', states: ['armed', 'settling']},
  {title: 'Planning', states: ['planning']},
  {title: 'Done', states: ['ended', 'settled', 'archived']},
]

const DAY = 86_400_000

function WindowBar(props: {release: Release; from: number; to: number; now: number}) {
  const w = windowOf(props.release)
  const span = props.to - props.from
  const start = w.start ? new Date(w.start).getTime() : undefined
  if (start === undefined)
    return (
      <Text size={1} muted>
        No date yet
      </Text>
    )
  const end = w.end ? new Date(w.end).getTime() : start + DAY
  const left = Math.max(0, ((start - props.from) / span) * 100)
  const right = Math.min(100, ((end - props.from) / span) * 100)
  const nowAt = ((props.now - props.from) / span) * 100
  return (
    <Box
      style={{position: 'relative', height: 16}}
      title={`${formatDate(w.start)} – ${formatDate(w.end)}`}
    >
      <Box style={{position: 'absolute', inset: '7px 0', background: 'var(--card-border-color)'}} />
      {right > 0 && left < 100 && (
        <Box
          style={{
            position: 'absolute',
            top: 3,
            bottom: 3,
            left: `${left}%`,
            width: `${Math.max(1, right - left)}%`,
            borderRadius: 3,
            background: w.end ? 'var(--card-focus-ring-color)' : 'var(--card-muted-fg-color)',
            opacity: w.source === 'intended' ? 0.45 : 1,
          }}
        />
      )}
      <Box
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: `${nowAt}%`,
          width: 2,
          background: 'var(--card-fg-color)',
        }}
      />
    </Box>
  )
}

export function OverviewView({workspace}: {workspace: Workspace}) {
  const {releases, now, index, definitions} = useReleases(workspace)
  const router = useRouter()
  const nowMs = new Date(now).getTime()
  const from = nowMs - 45 * DAY
  const to = nowMs + 120 * DAY

  return (
    <Stack gap={4}>
      <PrototypeClock workspace={workspace} now={now} />
      {PLAN_LIMITS[workspace].openReleases !== undefined && (
        <PlanCard
          open={openCount(releases)}
          limit={PLAN_LIMITS[workspace].openReleases!}
          full={!canOpenAnother(releases, PLAN_LIMITS[workspace])}
        />
      )}
      <Text size={1} muted>
        The bar shows each window from 45 days ago to 4 months ahead. A faded bar is still an
        intent; a solid one is scheduled. The line is now.
      </Text>
      {GROUPS.map((group) => {
        const rows = releases.filter((r) => group.states.includes(r.state))
        if (!rows.length) return null
        return (
          <Stack key={group.title} gap={2}>
            <Heading as="h3" size={0}>
              {group.title} · {rows.length}
            </Heading>
            {rows.map((r) => (
              <Card
                key={r._id}
                as="button"
                padding={3}
                radius={2}
                border
                onClick={() =>
                  router.navigate({view: 'detail', item: r._id.replace('_.releases.', '')})
                }
                style={{textAlign: 'left', cursor: 'pointer'}}
              >
                <Flex gap={3} align="center">
                  <Stack gap={2} flex={2} style={{minWidth: 0}}>
                    <Flex gap={2} align="center">
                      <Text weight="medium" textOverflow="ellipsis">
                        {r.metadata.title}
                      </Text>
                      <StateBadge state={r.state} />
                    </Flex>
                    <Text size={1} muted textOverflow="ellipsis">
                      {r.model === 'legacy'
                        ? `Today’s model · ${r.releaseType}`
                        : `${KIND_WORDS[r.metadata.releaseKind].label} · ${plainSentence(r, index, definitions)}`}
                    </Text>
                  </Stack>
                  <Box flex={1}>
                    <Text size={1} muted align="right">
                      {resolveMembers(r, index).length} member
                      {resolveMembers(r, index).length === 1 ? '' : 's'}
                    </Text>
                  </Box>
                  <Box flex={2}>
                    <WindowBar release={r} from={from} to={to} now={nowMs} />
                  </Box>
                </Flex>
              </Card>
            ))}
          </Stack>
        )
      })}
    </Stack>
  )
}
