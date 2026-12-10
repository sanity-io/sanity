// P-T3 · Campaigns (Personalization › Work). Reads the releases mock, option R-D (Faheem, 10 Dec): a campaign's content
// is a variant on the `campaign` dimension, and its timing comes from the release that flips it on. So this view keeps
// no clock of its own: every window shown here is read from a release. A campaign stays listed after it ends, and a
// recurring one shows its next window.
import {Badge, Box, Button, Card, Flex, Heading, Stack, Text} from '@sanity/ui'
import {useSyncExternalStore} from 'react'

import {
  type ReleaseState,
  STATE_WORDS,
  type VariantDefinition,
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
import {gapSentence, type LocaleGap, localeGaps} from '../localeReach'

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
const formatDate = (iso?: string) => (iso ? dateFormat.format(new Date(iso)) : '—')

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
  /** Composed versions inside this campaign, e.g. Winter gifts × Loyal customers. */
  composed: VariantDefinition[]
  pages: number
  unpublished: number
  windows: Window[]
  /** S-T2 R1: readers whose page has their own locale version miss this campaign. */
  gaps: LocaleGap[]
}

function campaignRows(workspace: Workspace): CampaignRow[] {
  const defs = definitions(workspace).filter((d) => d.conditions.campaign !== undefined)
  const index = laneIndex(workspace)
  const plain = defs.filter((d) => Object.keys(d.conditions).length === 1)
  return plain.map((definition) => {
    const value = definition.conditions.campaign
    const lanes = index.filter((e) => e.conditions.campaign === value)
    return {
      value,
      definition,
      composed: defs.filter((d) => d !== definition && d.conditions.campaign === value),
      pages: new Set(lanes.map((e) => e.group)).size,
      unpublished: lanes.filter((e) => !e.hasPublished).length,
      windows: windowsFor(workspace, value),
      gaps: localeGaps(index, (e) => e.conditions.campaign === value),
    }
  })
}

export function CampaignsView({workspace}: {workspace: Workspace}) {
  useSyncExternalStore(subscribe, getVersion)
  const rows = campaignRows(workspace)
  const clock = now(workspace)
  const openInTool = useOpenInTool()

  return (
    <Box padding={5}>
      <Stack gap={5}>
        <Stack gap={3}>
          <Flex gap={2}>
            <Badge>P-T3</Badge>
            <Badge tone="caution">Mock data · releases mock</Badge>
          </Flex>
          <Heading as="h2" size={3}>
            Campaigns
          </Heading>
          <Text muted size={1}>
            A campaign&apos;s content is a version for that campaign. When it runs comes from its
            release, so there is no second clock to keep in step. Campaigns stay listed after they
            end.
          </Text>
          <Text muted size={0}>
            Prototype clock: {formatDate(clock)}
          </Text>
        </Stack>

        <Card radius={2} border>
          <Stack>
            <Flex paddingX={3} paddingY={2} gap={3}>
              <ColumnHead flex={2}>Campaign</ColumnHead>
              <ColumnHead flex={1}>Pages</ColumnHead>
              <ColumnHead flex={2}>Window (from the release)</ColumnHead>
              <ColumnHead flex={1}>Status</ColumnHead>
            </Flex>
            {rows.map((row) => {
              const lead = leadWindow(row.windows)
              const others = row.windows.filter((w) => w !== lead)
              return (
                <Card
                  key={row.value}
                  borderTop
                  paddingX={3}
                  paddingY={3}
                  data-campaign-row={row.value}
                >
                  <Flex gap={3} align="flex-start">
                    <Stack flex={2} gap={2}>
                      <Flex gap={2} align="center">
                        <Text size={1} weight="medium">
                          {row.definition.title}
                        </Text>
                        {row.definition.mockOnly && (
                          <Badge fontSize={0} tone="caution">
                            mock only
                          </Badge>
                        )}
                      </Flex>
                      <Text muted size={0}>
                        campaign: {row.value}
                      </Text>
                      {row.composed.map((c) => (
                        <Text key={c.id} muted size={0}>
                          ↳ {c.title}
                        </Text>
                      ))}
                    </Stack>
                    <Stack flex={1} gap={2}>
                      <Text size={1}>{row.pages}</Text>
                      {row.unpublished > 0 && (
                        <Text size={0} style={{color: 'var(--card-badge-caution-fg-color)'}}>
                          {row.unpublished} not published yet
                        </Text>
                      )}
                      {row.gaps.length > 0 && (
                        <Text size={0} style={{color: 'var(--card-badge-caution-fg-color)'}}>
                          Misses {gapSentence(row.gaps)}: no version in their language
                        </Text>
                      )}
                    </Stack>
                    <Stack flex={2} gap={2}>
                      {lead ? (
                        <>
                          <Text size={1}>
                            {formatDate(lead.start)} –{' '}
                            {lead.end ? formatDate(lead.end) : 'no end yet'}
                          </Text>
                          <Text muted size={0}>
                            {lead.title} · {lead.source === 'armed' ? 'scheduled' : 'planned'}
                          </Text>
                          <Box>
                            <Button
                              mode="bleed"
                              fontSize={0}
                              padding={1}
                              text="Open release"
                              onClick={() =>
                                openInTool(
                                  'releases-new',
                                  'detail',
                                  lead.releaseId.split('.').pop(),
                                )
                              }
                            />
                          </Box>
                        </>
                      ) : (
                        <Text muted size={1}>
                          Not in a release yet
                        </Text>
                      )}
                      {others.map((w) => (
                        <Text key={w.releaseId} muted size={0}>
                          {w.title}: {STATE_WORDS[w.state]}
                          {w.end ? ` · ends ${formatDate(w.end)}` : ' · no end yet'}
                        </Text>
                      ))}
                    </Stack>
                    <Box flex={1}>
                      {lead ? (
                        <Badge tone={STATE_TONE[lead.state] ?? 'default'}>
                          {STATE_WORDS[lead.state]}
                        </Badge>
                      ) : (
                        <Badge>No release</Badge>
                      )}
                    </Box>
                  </Flex>
                </Card>
              )
            })}
          </Stack>
        </Card>
      </Stack>
    </Box>
  )
}

function ColumnHead({flex, children}: {flex: number; children: string}) {
  return (
    <Box flex={flex}>
      <Text muted size={0} weight="medium">
        {children}
      </Text>
    </Box>
  )
}
