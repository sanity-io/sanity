// R-T5 · Overview and planning: "What's happening across all releases?" One table grouped live → scheduled → planning →
// done, with a Window column that draws each release on a shared time axis (Figma JtIyOV 41:2). Old-model releases list
// in the same table (one id space).
import {Box, Button, Card, Flex, Text} from '@sanity/ui'
import {type CSSProperties, type KeyboardEvent} from 'react'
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
import {type Column, ToolPage, ToolTable, TwoLine} from '../shell/ui'
import {PlanCard, PrototypeClock, StateBadge} from './parts'
import {formatDate, useReleases} from './useReleases'

const GROUPS: {title: string; states: ReleaseState[]}[] = [
  {title: 'Live', states: ['live']},
  {title: 'Scheduled', states: ['armed', 'settling']},
  {title: 'Planning', states: ['planning']},
  {title: 'Done', states: ['ended', 'settled', 'archived']},
]

const DAY = 86_400_000
const BACK = 45
const AHEAD = 120

const COLUMNS: Column[] = [
  {key: 'release', title: 'Release'},
  {key: 'members', title: 'Members', width: 110, align: 'end'},
  {key: 'window', title: `Window · ${BACK} days back to 4 months ahead`, width: 400},
]

/** Bar colours: green for live, the accent for planned, muted for done. An intent (no schedule yet) is a dot. */
const BAR = {
  live: 'var(--card-badge-positive-dot-color, var(--card-badge-positive-fg-color))',
  planned: 'var(--card-focus-ring-color)',
  done: 'var(--card-muted-fg-color)',
} as const
const barKind = (state: ReleaseState): keyof typeof BAR =>
  state === 'live' ? 'live' : ['ended', 'settled', 'archived'].includes(state) ? 'done' : 'planned'

const swatch = (background: string, round = false): CSSProperties => ({
  display: 'inline-block',
  width: round ? 8 : 14,
  height: 8,
  borderRadius: round ? 4 : 2,
  background,
})

/** The timeline cell: a track line, the window as a bar (or a dot for an intent), and a line for today. */
function WindowCell(props: {release: Release; from: number; to: number; now: number}) {
  const w = windowOf(props.release)
  const pct = (t: number) => ((t - props.from) / (props.to - props.from)) * 100
  const start = w.start ? new Date(w.start).getTime() : undefined
  const end = w.end ? new Date(w.end).getTime() : undefined
  const intent = w.source === 'intended'
  const kind = barKind(props.release.state)
  const left = start === undefined ? 0 : Math.max(0, pct(start))
  const right = start === undefined ? 0 : Math.min(100, pct(end ?? start + DAY))
  const visible = start !== undefined && right > 0 && left < 100
  return (
    <Box
      style={{position: 'relative', height: 20, width: '100%'}}
      title={
        start === undefined
          ? 'No date yet'
          : `${intent ? 'Intended' : 'Scheduled'}: ${formatDate(w.start)} – ${formatDate(w.end)}`
      }
    >
      <Box
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 9,
          height: 2,
          borderRadius: 1,
          background: 'var(--card-border-color)',
        }}
      />
      {visible && intent && (
        <Box
          style={{
            position: 'absolute',
            top: 6,
            left: `calc(${left}% - 4px)`,
            width: 8,
            height: 8,
            borderRadius: 4,
            background: BAR.planned,
          }}
        />
      )}
      {visible && !intent && (
        <Box
          style={{
            position: 'absolute',
            top: 5,
            height: 10,
            left: `${left}%`,
            width: `${Math.max(1, right - left)}%`,
            borderRadius: 3,
            background: BAR[kind],
            opacity: kind === 'done' ? 0.55 : 1,
          }}
        />
      )}
      {!visible && (
        <Box style={{position: 'absolute', right: 0, top: 0, paddingLeft: 6}}>
          <Card tone="transparent" paddingX={1}>
            <Text muted size={0}>
              {start === undefined
                ? 'No date yet'
                : left >= 100
                  ? `From ${formatDate(w.start)} →`
                  : `← Ended ${formatDate(w.end ?? w.start)}`}
            </Text>
          </Card>
        </Box>
      )}
      <Box
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: `${pct(props.now)}%`,
          width: 1,
          background: 'var(--card-fg-color)',
        }}
      />
    </Box>
  )
}

function LegendItem({style, label}: {style: CSSProperties; label: string}) {
  return (
    <Flex gap={2} align="center">
      <span style={style} />
      <Text muted size={1}>
        {label}
      </Text>
    </Flex>
  )
}
const item = (style: CSSProperties, label: string) => <LegendItem style={style} label={label} />

function Legend() {
  return (
    <Flex gap={4} wrap="wrap" align="center">
      {item(swatch(BAR.live), 'Live')}
      {item(swatch(BAR.planned), 'Scheduled')}
      {item({...swatch(BAR.done), opacity: 0.55}, 'Done')}
      {item(swatch(BAR.planned, true), 'Intent, not scheduled')}
      {item(
        {display: 'inline-block', width: 1, height: 12, background: 'var(--card-fg-color)'},
        'Today',
      )}
    </Flex>
  )
}

export function OverviewView({workspace}: {workspace: Workspace}) {
  const {releases, now, index, definitions} = useReleases(workspace)
  const router = useRouter()
  const nowMs = new Date(now).getTime()
  const from = nowMs - BACK * DAY
  const to = nowMs + AHEAD * DAY
  const limits = PLAN_LIMITS[workspace]
  const groups = GROUPS.map((g) => {
    const rows = releases.filter((r) => g.states.includes(r.state))
    return {title: `${g.title} · ${rows.length}`, rows}
  })
  const open = (r: Release) =>
    router.navigate({view: 'detail', item: r._id.replace('_.releases.', '')})

  return (
    <ToolPage
      title="All releases"
      subtitle="Every release and when it runs: campaigns, tests and launches in one list."
      actions={
        <Button
          tone="primary"
          text="New release"
          disabled={!canOpenAnother(releases, limits)}
          onClick={() => router.navigate({view: 'new'})}
        />
      }
      note={`R-T5 · mock data from the releases mock · prototype clock ${formatDate(now)}`}
    >
      {limits.openReleases !== undefined && (
        <PlanCard
          open={openCount(releases)}
          limit={limits.openReleases}
          full={!canOpenAnother(releases, limits)}
        />
      )}
      <ToolTable
        columns={COLUMNS}
        groups={groups}
        rowKey={(r) => r._id}
        empty="No releases in this workspace."
        footer={<Legend />}
        rowProps={(r) => ({
          'role': 'button',
          'tabIndex': 0,
          'data-release-row': r._id,
          'onClick': () => open(r),
          'onKeyDown': (e: KeyboardEvent) => {
            if (e.key === 'Enter') open(r)
          },
          'style': {cursor: 'pointer'},
        })}
        renderCell={(r, column) => {
          switch (column.key) {
            case 'release':
              return (
                <TwoLine
                  title={r.metadata.title}
                  badges={<StateBadge state={r.state} />}
                  subtitle={
                    r.model === 'legacy'
                      ? `Today’s model · ${r.releaseType}`
                      : `${KIND_WORDS[r.metadata.releaseKind].label} · ${plainSentence(r, index, definitions)}`
                  }
                />
              )
            case 'members': {
              const n = resolveMembers(r, index).length
              return (
                <Text size={1} muted>
                  {n} member{n === 1 ? '' : 's'}
                </Text>
              )
            }
            case 'window':
              return <WindowCell release={r} from={from} to={to} now={nowMs} />
            default:
              return null
          }
        }}
      />
      <PrototypeClock workspace={workspace} now={now} />
    </ToolPage>
  )
}
