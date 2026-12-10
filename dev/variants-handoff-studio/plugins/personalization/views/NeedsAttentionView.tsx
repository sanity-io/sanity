// P-T4 · Needs attention: the home of the Personalization tool (P4 board, Variants · Product areas). One list of
// what needs a person now, from two sources:
//  - the releases mock (tests and campaigns): a test that ended without a winner, a test or campaign ending soon,
//    a campaign with versions that are not published yet, a campaign still being planned with no end date;
//  - live definitions: an audience no page uses.
// Each item says why it is here and opens the view where it is fixed. "Default changed" waits on field-level sync
// (S-T3, 21 May) and "segment removed in the CDP" on connections (P-T5, 9 Jul); both are listed as coming.
import {Badge, Box, Button, Card, Flex, Heading, Stack, Text} from '@sanity/ui'
import {useEffect, useState, useSyncExternalStore} from 'react'
import {useClient} from 'sanity'
import {useRouter} from 'sanity/router'

import {type Release} from '../../_mock-lake/releases/contract'
import {type Workspace} from '../../_mock-lake/releases/fixtures'
import {
  getVersion,
  laneIndex,
  listReleases,
  listTests,
  now,
  subscribe,
  windowsFor,
} from '../../_mock-lake/releases/mockLake'

type Kind = 'tests' | 'campaigns' | 'audiences'
type Tone = 'critical' | 'caution' | 'primary'

interface Item {
  id: string
  kind: Kind
  tone: Tone
  title: string
  why: string
  action: string
  /** The view in this tool where the item is fixed. */
  view: string
}

const KIND_WORDS: Record<Kind, string> = {
  tests: 'Tests',
  campaigns: 'Campaigns',
  audiences: 'Audiences',
}
const DAY = 24 * 60 * 60 * 1000
const SOON_DAYS = 30

const dateFormat = new Intl.DateTimeFormat('en-GB', {day: 'numeric', month: 'short'})
const formatDate = (iso: string) => dateFormat.format(new Date(iso))
const daysBetween = (from: string, to: string) =>
  Math.ceil((Date.parse(to) - Date.parse(from)) / DAY)

// Definitions and the definition each version points at, in one read. Unused audiences are counted here in the
// browser, as the Audiences view does: a nested count() over every version per definition is slow and easy to get
// wrong across perspectives.
const AUDIENCE_USE_GROQ = `{
  "definitions": *[_type == "system.variant"]{_id, "title": metadata.title, "keys": conditions[].name},
  "used": array::unique(*[defined(_system.variant)]._system.variant._ref)
}`

interface AudienceUse {
  definitions: {_id: string; title?: string; keys?: string[] | null}[]
  used: string[]
}

/** An audience nobody has written a version for: not a locale, not a test arm, not a fixture. */
function unusedAudiences({definitions, used}: AudienceUse) {
  const usedIds = new Set(used)
  return definitions.filter((d) => {
    const keys = d.keys ?? []
    if (keys.length === 0 || (keys.length === 1 && keys[0] === 'locale')) return false
    // Test arms are Tests' and campaigns are Campaigns': this tool lists each thing in one place.
    if (keys.includes('experiment') || keys.includes('campaign') || d.title?.startsWith('ZZ'))
      return false
    return !usedIds.has(d._id)
  })
}

function releaseItems(workspace: Workspace): Item[] {
  const clock = now(workspace)
  const items: Item[] = []

  for (const {release, end} of listTests(workspace)) {
    const title = release.metadata.title
    if (release.state === 'ended' && !release.metadata.experiment?.winner) {
      items.push({
        id: `${release._id}:winner`,
        kind: 'tests',
        tone: 'critical',
        title,
        why: 'The test has ended and no winner is picked. Visitors see Default until you decide.',
        action: 'Pick a winner',
        view: 'tests',
      })
    } else if (release.state === 'live' && end) {
      const days = daysBetween(clock, end.at)
      if (days <= SOON_DAYS)
        items.push({
          id: `${release._id}:ending`,
          kind: 'tests',
          tone: 'caution',
          title,
          why: `Ends ${formatDate(end.at)}, in ${days} days. The end date is set on its release.`,
          action: 'Open test',
          view: 'tests',
        })
    }
  }

  const campaigns = new Set(
    listReleases(workspace)
      .filter((r: Release) => r.metadata.behaviour === 'flip')
      .map((r) => r.membership.criteria?.dimension?.campaign)
      .filter((c): c is string => Boolean(c)),
  )
  const index = laneIndex(workspace)
  for (const campaign of campaigns) {
    for (const w of windowsFor(workspace, campaign)) {
      if (w.state === 'live' && w.end) {
        const days = daysBetween(clock, w.end)
        if (days <= SOON_DAYS)
          items.push({
            id: `${w.releaseId}:ending`,
            kind: 'campaigns',
            tone: 'caution',
            title: w.title,
            why: `Live until ${formatDate(w.end)}, ${days} days from now. Plan what replaces it.`,
            action: 'Open campaigns',
            view: 'campaigns',
          })
      }
      if (w.state === 'planning' && !w.end) {
        items.push({
          id: `${w.releaseId}:no-end`,
          kind: 'campaigns',
          tone: 'caution',
          title: w.title,
          why: 'Still being planned, with no end date. It cannot be scheduled until its release has one.',
          action: 'Open campaigns',
          view: 'campaigns',
        })
      }
    }
    const unpublished = index.filter((e) => e.conditions.campaign === campaign && !e.hasPublished)
    if (unpublished.length > 0) {
      items.push({
        id: `${campaign}:unpublished`,
        kind: 'campaigns',
        tone: 'critical',
        title: `${unpublished.length} ${campaign} version${unpublished.length === 1 ? '' : 's'} not published`,
        why: `${unpublished.map((e) => e.title).join(', ')}. A campaign only shows versions that are published.`,
        action: 'Open campaigns',
        view: 'campaigns',
      })
    }
  }
  return items
}

const TONE_ORDER: Record<Tone, number> = {critical: 0, caution: 1, primary: 2}

export function NeedsAttentionView({workspace}: {workspace: Workspace}) {
  useSyncExternalStore(subscribe, getVersion)
  const router = useRouter()
  const client = useClient({apiVersion: '2025-02-19'})
  const [unused, setUnused] = useState<{_id: string; title?: string}[] | null>(null)

  useEffect(() => {
    let cancelled = false
    client
      .withConfig({perspective: 'raw', useCdn: false})
      .fetch<AudienceUse>(AUDIENCE_USE_GROQ)
      .then((result) => {
        if (!cancelled) setUnused(unusedAudiences(result))
      })
      .catch(() => {
        if (!cancelled) setUnused([])
      })
    return () => {
      cancelled = true
    }
  }, [client])

  const items = [
    ...releaseItems(workspace),
    // One summary line, not one row per audience: unused audiences are a backlog, not an alarm.
    ...(unused && unused.length > 0
      ? [
          {
            id: 'audiences:unused',
            kind: 'audiences',
            tone: 'primary',
            title: `${unused.length} audience${unused.length === 1 ? ' has' : 's have'} no versions yet`,
            why: `Their visitors see Default everywhere: ${unused
              .slice(0, 4)
              .map((d) => d.title ?? d._id)
              .join(', ')}${unused.length > 4 ? ` and ${unused.length - 4} more` : ''}.`,
            action: 'Open audiences',
            view: 'audiences',
          } satisfies Item,
        ]
      : []),
  ].sort((a, b) => TONE_ORDER[a.tone] - TONE_ORDER[b.tone])

  const counts = (kind: Kind) => items.filter((i) => i.kind === kind).length

  return (
    <Box padding={5}>
      <Stack gap={5}>
        <Stack gap={3}>
          <Flex gap={2}>
            <Badge>P-T4</Badge>
            <Badge tone="caution">Mock releases · live audiences</Badge>
          </Flex>
          <Heading as="h2" size={3}>
            Needs attention
          </Heading>
          <Text muted size={1}>
            What needs a person now across audiences, campaigns and tests. Each item opens the place
            where it is fixed.
          </Text>
        </Stack>

        <Flex gap={3}>
          {(['tests', 'campaigns', 'audiences'] as Kind[]).map((kind) => (
            <Card key={kind} flex={1} padding={4} radius={2} border data-attention-tile={kind}>
              <Stack gap={3}>
                <Text size={4} weight="semibold">
                  {kind === 'audiences' ? (unused === null ? '…' : unused.length) : counts(kind)}
                </Text>
                <Text muted size={1}>
                  {KIND_WORDS[kind]}
                </Text>
              </Stack>
            </Card>
          ))}
        </Flex>

        <Card radius={2} border>
          <Stack>
            {items.length === 0 && (
              <Box padding={4}>
                <Text muted size={1}>
                  Nothing needs attention.
                </Text>
              </Box>
            )}
            {items.map((item, i) => (
              <Card key={item.id} borderTop={i > 0} padding={3} data-attention-item={item.id}>
                <Flex gap={3} align="center">
                  <Box style={{width: 88, flexShrink: 0}}>
                    <Badge tone={item.tone === 'primary' ? 'default' : item.tone}>
                      {KIND_WORDS[item.kind]}
                    </Badge>
                  </Box>
                  <Stack flex={1} gap={2}>
                    <Text size={1} weight="medium">
                      {item.title}
                    </Text>
                    <Text muted size={1}>
                      {item.why}
                    </Text>
                  </Stack>
                  <Button
                    mode="ghost"
                    fontSize={1}
                    padding={2}
                    text={item.action}
                    onClick={() => router.navigate({view: item.view})}
                  />
                </Flex>
              </Card>
            ))}
          </Stack>
        </Card>

        <Text muted size={0}>
          Coming: “Default changed” when field-level sync lands (21 May), and “segment removed in
          the CDP” with connections (9 Jul).
        </Text>
      </Stack>
    </Box>
  )
}
