// P-T1 · Audiences (Personalization › Set up). A live read of the workspace's variant definitions, grouped by sub use
// case (Variants Product Areas ch. 03: P-a audience or segment, P-b lifecycle, P-c geo or market, P-f campaign, custom).
// Locale-only definitions belong to Localization and are left out; test arms belong to Tests. A composed definition
// (audience × locale) is listed with its audience and marked. Every audience is decided in Studio today: the Source
// column reads "Studio" until CDP and CRM sync arrive (P-T5, 9 Jul).
import {Badge, Box, Card, Flex, Heading, Stack, Text} from '@sanity/ui'
import {useEffect, useMemo, useState} from 'react'
import {useClient} from 'sanity'

interface Condition {
  name: string
  value: string
}

interface Definition {
  _id: string
  title?: string
  priority?: number
  conditions: Condition[] | Record<string, string> | null
}

interface VersionRow {
  group?: string
  def: string
}

const AUDIENCES_GROQ = `{
  "definitions": *[_type == "system.variant"]{_id, priority, "title": metadata.title, conditions},
  "versions": *[defined(_system.variant)]{"group": _system.group._ref, "def": _system.variant._ref}
}`

/** Sub use cases, in the order the tool lists them. */
const GROUPS = [
  {id: 'audience', title: 'Audience or segment', code: 'P-a'},
  {id: 'lifecycle', title: 'Lifecycle stage', code: 'P-b'},
  {id: 'market', title: 'Geo or market', code: 'P-c'},
  {id: 'campaign', title: 'Campaign or season', code: 'P-f'},
  {id: 'custom', title: 'Custom', code: 'custom'},
] as const

type GroupId = (typeof GROUPS)[number]['id']

const KEY_GROUP: Record<string, GroupId> = {
  audience: 'audience',
  segment: 'audience',
  tier: 'audience',
  age: 'audience',
  gender: 'audience',
  lifecycle: 'lifecycle',
  market: 'market',
  country: 'market',
  region: 'market',
  campaign: 'campaign',
}

/** Definitions store conditions as a list; older ones as an object. */
function conditionsOf(def: Definition): Condition[] {
  if (Array.isArray(def.conditions)) return def.conditions
  return Object.entries(def.conditions ?? {}).map(([name, value]) => ({name, value}))
}

function groupOf(conditions: Condition[]): GroupId | 'locale-only' | 'test' {
  const keys = conditions.map((c) => c.name)
  if (keys.includes('experiment')) return 'test'
  const own = keys.filter((k) => k !== 'locale')
  if (own.length === 0) return 'locale-only'
  for (const id of ['campaign', 'market', 'lifecycle', 'audience'] as GroupId[]) {
    if (own.some((k) => KEY_GROUP[k] === id)) return id
  }
  return 'custom'
}

/** "audience is loyal-customers and locale is de-DE" */
function ruleSentence(conditions: Condition[]): string {
  return conditions.map((c) => `${c.name} is ${c.value}`).join(' and ')
}

interface Row {
  def: Definition
  conditions: Condition[]
  pages: number
  withLocale?: string
  /** Another definition in the same group can match the same visitor at the same priority. */
  tie: boolean
}

export function AudiencesView() {
  const client = useClient({apiVersion: '2025-02-19'})
  const [data, setData] = useState<{definitions: Definition[]; versions: VersionRow[]} | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    client
      .withConfig({perspective: 'raw', useCdn: false})
      .fetch<{definitions: Definition[]; versions: VersionRow[]}>(AUDIENCES_GROQ)
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : String(err))
      })
    return () => {
      cancelled = true
    }
  }, [client])

  const {grouped, tests} = useMemo(() => {
    const pagesByDef = new Map<string, Set<string>>()
    for (const v of data?.versions ?? []) {
      if (!v.group) continue
      const set = pagesByDef.get(v.def) ?? new Set<string>()
      set.add(v.group)
      pagesByDef.set(v.def, set)
    }
    const byGroup = new Map<GroupId, Row[]>()
    let testCount = 0
    for (const def of data?.definitions ?? []) {
      if (def.title?.startsWith('ZZ')) continue
      const conditions = conditionsOf(def)
      const group = groupOf(conditions)
      if (group === 'test') {
        testCount++
        continue
      }
      if (group === 'locale-only') continue
      const rows = byGroup.get(group) ?? []
      rows.push({
        def,
        conditions,
        pages: pagesByDef.get(def._id)?.size ?? 0,
        withLocale: conditions.find((c) => c.name === 'locale')?.value,
        tie: false,
      })
      byGroup.set(group, rows)
    }
    // A tie: two definitions in one group share a key with different values only when they cannot both match, so a tie
    // needs different keys (both can match one visitor) and the same priority. ADR-3 then has to break it.
    for (const rows of byGroup.values()) {
      for (const row of rows) {
        const keys = new Set(row.conditions.map((c) => c.name))
        row.tie = rows.some(
          (other) =>
            other !== row &&
            (other.def.priority ?? 0) === (row.def.priority ?? 0) &&
            !other.conditions.some((c) => keys.has(c.name)),
        )
      }
      rows.sort((a, b) => (b.def.priority ?? 0) - (a.def.priority ?? 0) || b.pages - a.pages)
    }
    return {grouped: byGroup, tests: testCount}
  }, [data])

  return (
    <Box padding={5}>
      <Stack gap={5}>
        <Stack gap={3}>
          <Flex gap={2}>
            <Badge>P-T1</Badge>
            <Badge tone="positive">Live data</Badge>
          </Flex>
          <Heading as="h2" size={3}>
            Audiences
          </Heading>
          <Text muted size={1}>
            Who each version is for, grouped by what kind of audience it is. Locales are managed in
            Localization, and test arms in Tests.
          </Text>
        </Stack>

        {error && (
          <Card padding={3} tone="critical" radius={2}>
            <Text size={1}>Could not read audiences: {error}</Text>
          </Card>
        )}
        {!data && !error && (
          <Text muted size={1}>
            Loading audiences…
          </Text>
        )}

        {data &&
          GROUPS.filter((g) => grouped.has(g.id)).map((group) => {
            const rows = grouped.get(group.id) ?? []
            return (
              <Stack key={group.id} gap={2} data-audience-group={group.id}>
                <Flex gap={2} align="center">
                  <Text size={1} weight="semibold">
                    {group.title}
                  </Text>
                  <Text muted size={0}>
                    {rows.length}
                  </Text>
                </Flex>
                <Card radius={2} border>
                  <Stack>
                    <Flex paddingX={3} paddingY={2} gap={3}>
                      <ColumnHead flex={2}>Audience</ColumnHead>
                      <ColumnHead flex={3}>Rule</ColumnHead>
                      <ColumnHead flex={1}>Pages</ColumnHead>
                      <ColumnHead flex={1}>Source</ColumnHead>
                      <ColumnHead flex={1}>Priority</ColumnHead>
                    </Flex>
                    {rows.map((row) => (
                      <Card key={row.def._id} borderTop paddingX={3} paddingY={3}>
                        <Flex gap={3} align="flex-start">
                          <Stack flex={2} gap={2}>
                            <Text size={1} weight="medium">
                              {row.def.title ?? row.def._id}
                            </Text>
                            {row.withLocale ? (
                              <Text muted size={0}>
                                with locale {row.withLocale}
                              </Text>
                            ) : (
                              <Text muted size={0}>
                                Source language only: readers in another locale get their locale
                                first
                              </Text>
                            )}
                          </Stack>
                          <Box flex={3}>
                            <Text muted size={1}>
                              {ruleSentence(row.conditions)}
                            </Text>
                          </Box>
                          <Box flex={1}>
                            <Text size={1}>{row.pages}</Text>
                          </Box>
                          <Box flex={1}>
                            <Text size={1}>Studio</Text>
                          </Box>
                          <Stack flex={1} gap={2}>
                            <Text size={1}>{row.def.priority ?? 0}</Text>
                            {row.tie && (
                              <Text size={0} style={{color: 'var(--card-badge-caution-fg-color)'}}>
                                Tie: set an order
                              </Text>
                            )}
                          </Stack>
                        </Flex>
                      </Card>
                    ))}
                  </Stack>
                </Card>
              </Stack>
            )
          })}

        {data && tests > 0 && (
          <Text muted size={0}>
            {tests} test arms are not listed here. They are in Tests.
          </Text>
        )}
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
