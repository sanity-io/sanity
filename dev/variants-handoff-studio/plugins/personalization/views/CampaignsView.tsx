// P-T3 · Campaigns (Personalization › Work). Reads the releases mock, option R-D (Faheem, 10 Dec): a campaign's content
// is a variant on the `campaign` dimension, and its timing comes from the release that flips it on. So this view keeps
// no clock of its own: every window shown here is read from a release. A campaign stays listed after it ends, and a
// recurring one shows its next window.
import {Badge, Button, Text} from '@sanity/ui'
import {useSyncExternalStore} from 'react'

import {
  entryHas,
  type ReleaseState,
  STATE_WORDS,
  type VariantDefinition,
  versionTitle,
} from '../../_mock-lake/releases/contract'
import {type Workspace} from '../../_mock-lake/releases/fixtures'
import {
  definitions,
  getVersion,
  laneIndex,
  now,
  subscribe,
  windowsFor,
} from '../../_mock-lake/releases/mockLake'
import {useOpenInTool} from '../../shell/ToolShell'
import {Callout, type Column, ToneText, ToolPage, ToolTable, TwoLine} from '../../shell/ui'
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

type Window = ReturnType<typeof windowsFor>[number]

/** Which window the row leads with: the live one, else the next scheduled one, else the latest. */
function leadWindow(windows: Window[]): Window | undefined {
  const order: ReleaseState[] = [
    'live',
    'armed',
    'planning',
    'ended',
    'settling',
    'settled',
    'archived',
  ]
  return windows.toSorted((a, b) => order.indexOf(a.state) - order.indexOf(b.state))[0]
}

const STATE_TONE: Partial<Record<ReleaseState, 'positive' | 'primary' | 'caution'>> = {
  live: 'positive',
  armed: 'primary',
  planning: 'caution',
}

interface CampaignRow {
  value: string
  definition: VariantDefinition
  /** Multi-variant versions inside this campaign, by title, e.g. "de-DE · Winter gifts". */
  composed: string[]
  pages: number
  unpublished: number
  windows: Window[]
  /** S-T2 R1: readers whose page has their own locale version miss this campaign. */
  gaps: LocaleGap[]
}

function campaignRows(workspace: Workspace): CampaignRow[] {
  const all = definitions(workspace)
  const index = laneIndex(workspace)
  return all
    .filter((d) => d.dimension === 'campaign')
    .map((definition) => {
      const value = definition.value
      // Multi-variant: every version whose set holds this campaign, alone or with a locale or audience.
      const lanes = index.filter((e) => entryHas(e, 'campaign', value))
      const composed = [
        ...new Set(lanes.filter((e) => e.definitions.length > 1).map((e) => versionTitle(e, all))),
      ].toSorted()
      return {
        value,
        definition,
        composed,
        pages: new Set(lanes.map((e) => e.group)).size,
        unpublished: lanes.filter((e) => !e.hasPublished).length,
        windows: windowsFor(workspace, value),
        gaps: localeGaps(index, (e) => entryHas(e, 'campaign', value)),
      }
    })
}

export function CampaignsView({workspace}: {workspace: Workspace}) {
  useSyncExternalStore(subscribe, getVersion)
  const rows = campaignRows(workspace)
  const clock = now(workspace)
  const openInTool = useOpenInTool()

  const columns: Column[] = [
    {key: 'campaign', title: 'Campaign'},
    {key: 'status', title: 'Status', width: 130},
    {key: 'window', title: 'Window', width: 240},
    {key: 'pages', title: 'Pages', width: 150},
    {key: 'open', title: '', width: 160, align: 'end'},
  ]

  return (
    <ToolPage
      title="Campaigns"
      subtitle="Each campaign runs in a release. Its dates come from the release, and it stays listed after it ends."
      note={`P-T3 · mock data from the releases mock · prototype clock ${formatDate(clock)}`}
    >
      <ToolTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.value}
        rowProps={(row) => ({'data-campaign-row': row.value})}
        footer={`${rows.length} campaigns · dates are read from each release`}
        empty="No campaigns in this workspace."
        renderCell={(row, column) => {
          const lead = leadWindow(row.windows)
          const others = row.windows.filter((w) => w !== lead)
          switch (column.key) {
            case 'campaign':
              return (
                <TwoLine
                  title={row.definition.title}
                  badges={
                    row.definition.mockOnly ? <Badge tone="caution">mock only</Badge> : undefined
                  }
                  subtitle={
                    row.composed.length > 0
                      ? `campaign: ${row.value} · also as ${row.composed.join(', ')}`
                      : `campaign: ${row.value}`
                  }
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
              return lead ? (
                <Badge tone={STATE_TONE[lead.state] ?? 'default'}>{STATE_WORDS[lead.state]}</Badge>
              ) : (
                <Badge>No release</Badge>
              )
            case 'window':
              return lead ? (
                <TwoLine
                  title={`${formatShort(lead.start, clock)} – ${lead.end ? formatShort(lead.end, clock) : 'no end set'}`}
                  subtitle={
                    others.length > 0
                      ? others
                          .map((w) => `${w.title}: ${STATE_WORDS[w.state].toLowerCase()}`)
                          .join(' · ')
                      : lead.source === 'armed'
                        ? 'Scheduled'
                        : 'Planned'
                  }
                />
              ) : (
                <Text muted size={1}>
                  Not in a release yet
                </Text>
              )
            case 'pages':
              return (
                <TwoLine
                  title={String(row.pages)}
                  extra={
                    row.unpublished > 0 ? (
                      <ToneText tone="caution">{row.unpublished} not published</ToneText>
                    ) : undefined
                  }
                />
              )
            default:
              return lead ? (
                <Button
                  mode="ghost"
                  fontSize={1}
                  padding={3}
                  text="Open release"
                  onClick={() =>
                    openInTool('releases-new', 'detail', lead.releaseId.split('.').pop())
                  }
                />
              ) : null
          }
        }}
      />
      <Callout title="A campaign is a variant on the campaign dimension">
        The campaign holds the versions. The release holds the window, what happens at the end, and
        the checks before it goes live.
      </Callout>
    </ToolPage>
  )
}
