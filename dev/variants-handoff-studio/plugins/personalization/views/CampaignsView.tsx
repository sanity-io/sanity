// P-T3 · Campaigns (Personalization › Work). FUSE (Faheem, 11 Dec, F1–F4, option B): a campaign is a release of type
// Campaign. It holds no content: it points at its versions (lanes keyed by its slug) and has a schedule (who sees them,
// and when). When it ends it steps back and the versions stay. This view is the Releases list filtered to campaigns. It
// keeps no clock of its own.
import {Badge, Button, Text} from '@sanity/ui'
import {useSyncExternalStore} from 'react'

import {
  isCampaign,
  KIND_WORDS,
  type Release,
  type ReleaseState,
  scheduleOf,
  STATE_WORDS,
  windowOf,
} from '../../_mock-lake/releases/contract'
import {type Workspace} from '../../_mock-lake/releases/fixtures'
import {
  definitions,
  getVersion,
  laneIndex,
  listReleases,
  now,
  subscribe,
} from '../../_mock-lake/releases/mockLake'
import {useOpenInTool} from '../../shell/ToolShell'
import {Callout, type Column, ToneText, ToolPage, ToolTable, TwoLine} from '../../shell/ui'
import {campaignChangeSet} from '../campaignChangeSet'
import {gapSentence, type LocaleGap, localeGaps} from '../localeReach'

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
const formatDate = (iso?: string) => (iso ? dateFormat.format(new Date(iso)) : '—')
const shortFormat = new Intl.DateTimeFormat('en-GB', {day: 'numeric', month: 'short'})
/** Day and month; the year too when it is not the clock's year, so a date a year out can't read as this one. */
const formatShort = (iso: string | undefined, clockIso: string) =>
  iso
    ? new Date(iso).getUTCFullYear() === new Date(clockIso).getUTCFullYear()
      ? shortFormat.format(new Date(iso))
      : dateFormat.format(new Date(iso))
    : '—'

/** Live first, then scheduled, then planned, then the ended ones. */
const STATE_ORDER: ReleaseState[] = [
  'live',
  'armed',
  'planning',
  'ended',
  'settling',
  'settled',
  'archived',
]

const STATE_TONE: Partial<Record<ReleaseState, 'positive' | 'primary' | 'caution'>> = {
  live: 'positive',
  armed: 'primary',
  planning: 'caution',
}

interface CampaignRow {
  release: Release
  /** Versions this campaign points at, by who they reach, e.g. "de-DE · Loyal customers". */
  versions: string[]
  pages: number
  /** Release diff proposal: "Changes 4 pages for Loyal customers in 3 locales". */
  summary: string
  /** S-T2 R1: readers whose page has their own locale version miss this campaign. */
  gaps: LocaleGap[]
}

function campaignRows(workspace: Workspace): CampaignRow[] {
  const all = definitions(workspace)
  const index = laneIndex(workspace)
  return listReleases(workspace)
    .filter(isCampaign)
    .map((release) => {
      // FUSE B: a campaign's versions are its lanes, keyed by its slug. The change set compares each with Default.
      const set = campaignChangeSet(release, index, all)
      const lanes = new Set(set.changes.map((c) => `${c.group}:${c.lane}`))
      return {
        release,
        versions: [...new Set(set.changes.map((c) => c.reaches))].toSorted(),
        pages: set.pages,
        summary: set.summary,
        gaps: localeGaps(index, (e) => lanes.has(`${e.group}:${e.lane}`)),
      }
    })
    .toSorted(
      (a, b) =>
        STATE_ORDER.indexOf(a.release.state) - STATE_ORDER.indexOf(b.release.state) ||
        (b.release.metadata.priority ?? 0) - (a.release.metadata.priority ?? 0),
    )
}

export function CampaignsView({workspace}: {workspace: Workspace}) {
  useSyncExternalStore(subscribe, getVersion)
  const rows = campaignRows(workspace)
  const clock = now(workspace)
  const openInTool = useOpenInTool()

  const columns: Column[] = [
    {key: 'campaign', title: 'Campaign'},
    {key: 'status', title: 'Status', width: 130},
    {key: 'schedule', title: 'Who and when', width: 280},
    {key: 'priority', title: 'Priority', width: 90, align: 'end'},
    {key: 'pages', title: 'Pages', width: 110},
    {key: 'open', title: '', width: 160, align: 'end'},
  ]

  return (
    <ToolPage
      title="Campaigns"
      subtitle="A campaign is a release that serves its versions during its window, then steps back. The versions stay, and it stays listed after it ends."
      note={`P-T3 · campaign releases from the releases mock · prototype clock ${formatDate(clock)}`}
    >
      <ToolTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.release._id}
        rowProps={(row) => ({'data-campaign-row': row.release.metadata.slug ?? row.release._id})}
        footer={`${rows.length} campaigns · when two overlap on a page, the higher priority wins`}
        empty="No campaigns in this workspace."
        renderCell={(row, column) => {
          const {release} = row
          const window = windowOf(release)
          switch (column.key) {
            case 'campaign':
              return (
                <TwoLine
                  title={release.metadata.title}
                  subtitle={[
                    KIND_WORDS[release.metadata.releaseKind].label,
                    // Three kinds (11 Dec): a yearly campaign is a Campaign with this option, not its own kind.
                    release.metadata.releaseKind === 'recurring' ? 'Repeats every year' : undefined,
                    release.metadata.slug,
                    row.versions.length > 0
                      ? `versions: ${row.versions.join(', ')}`
                      : 'no versions yet',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                  extra={
                    row.gaps.length > 0 ? (
                      <ToneText tone="caution">
                        Misses {gapSentence(row.gaps)}: no version in their language
                      </ToneText>
                    ) : undefined
                  }
                />
              )
            case 'status':
              return (
                <Badge tone={STATE_TONE[release.state] ?? 'default'}>
                  {STATE_WORDS[release.state]}
                </Badge>
              )
            case 'schedule': {
              const rows = scheduleOf(release)
              return (
                <TwoLine
                  title={`${formatShort(window.start, clock)} – ${window.end ? formatShort(window.end, clock) : 'no end set'}`}
                  subtitle={
                    rows.length === 1 && rows[0].id === 'everyone'
                      ? 'Everyone'
                      : rows
                          .map(
                            (r) =>
                              `${r.title}: ${formatShort(r.start, clock)} – ${r.end ? formatShort(r.end, clock) : 'no end'}`,
                          )
                          .join(' · ')
                  }
                />
              )
            }
            case 'priority':
              return <Text size={1}>{release.metadata.priority ?? 0}</Text>
            case 'pages':
              return (
                <TwoLine
                  title={String(row.pages)}
                  subtitle={row.pages > 0 ? row.summary : undefined}
                  extra={
                    row.pages === 0 && (release.state === 'live' || release.state === 'armed') ? (
                      <ToneText tone="caution">Empty</ToneText>
                    ) : undefined
                  }
                />
              )
            default:
              return (
                <Button
                  mode="ghost"
                  fontSize={1}
                  padding={3}
                  text="Open changes"
                  // Release diff proposal: the release detail opens on its Changes tab (5fb184cac3).
                  onClick={() => openInTool('releases-new', 'detail', release._id.split('.').pop())}
                />
              )
          }
        }}
      />
      <Callout title="A campaign is a release type">
        It holds no content. It points at its versions and has a schedule: who sees them, and when.
        When it ends it steps back and the versions stay, so a campaign that runs every year can run
        again. A live campaign wins for the readers in its scope.
      </Callout>
    </ToolPage>
  )
}
