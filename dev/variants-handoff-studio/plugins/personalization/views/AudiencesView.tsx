// P-T1 · Audiences (Personalization › Set up). A live read of the workspace's variant definitions, grouped by sub use
// case (Variants Product Areas ch. 03: P-a audience or segment, P-b lifecycle, P-c geo or market, P-f campaign, custom).
// Locale-only definitions belong to Localization and are left out; test arms belong to Tests. Multi-variant: only
// one-attribute definitions are listed; a version with a set (audience + locale) counts toward each of its parts. Every audience is decided in Studio today: the Source
// column reads "Studio" until CDP and CRM sync arrive (P-T5, 9 Jul).
import {Badge, Card, Text} from '@sanity/ui'
import {useEffect, useMemo, useState} from 'react'
import {useClient} from 'sanity'

import {Callout, type Column, ToneText, ToolPage, ToolTable, TwoLine} from '../../shell/ui'
import {versionDefinitions} from '../../shell/versions'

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
    // Multi-variant: a version counts toward every definition in its set (a carrier is split into its parts).
    const stored = (data?.definitions ?? []).map((d) => ({
      _id: d._id,
      conditions: d.conditions ?? undefined,
    }))
    const pagesByDef = new Map<string, Set<string>>()
    for (const v of data?.versions ?? []) {
      if (!v.group) continue
      for (const id of versionDefinitions({variant: {_ref: v.def}}, stored).ids) {
        const set = pagesByDef.get(id) ?? new Set<string>()
        set.add(v.group)
        pagesByDef.set(id, set)
      }
    }
    const byGroup = new Map<GroupId, Row[]>()
    let testCount = 0
    for (const def of data?.definitions ?? []) {
      if (def.title?.startsWith('ZZ')) continue
      const conditions = conditionsOf(def)
      // A set (carrier or older permutation) is not an audience of its own: its pages count toward its parts above.
      if (conditions.length > 1) continue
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

  const columns: Column[] = [
    {key: 'audience', title: 'Audience'},
    {key: 'rule', title: 'Rule', width: 300},
    {key: 'pages', title: 'Pages', width: 110},
    {key: 'source', title: 'Source', width: 110},
    {key: 'priority', title: 'Priority', width: 130},
  ]
  const groups = GROUPS.filter((g) => grouped.has(g.id)).map((g) => ({
    title: `${g.title} · ${grouped.get(g.id)?.length ?? 0}`,
    rows: (grouped.get(g.id) ?? []).map((row) => ({...row, groupId: g.id})),
  }))
  const total = groups.reduce((n, g) => n + g.rows.length, 0)

  return (
    <ToolPage
      title="Audiences"
      subtitle="Who each version is for, grouped by kind. Locales live in Localization, test arms in Tests."
      note="P-T1 · live data from this workspace's dataset"
    >
      {error && (
        <Card padding={4} tone="critical" radius={3} border>
          <Text size={1}>Could not read audiences: {error}</Text>
        </Card>
      )}
      {!data && !error && (
        <Text muted size={1}>
          Loading audiences…
        </Text>
      )}
      {data && (
        <ToolTable
          columns={columns}
          groups={groups}
          rowKey={(row) => row.def._id}
          rowProps={(row) => ({'data-audience-group': row.groupId})}
          empty="No audiences yet."
          footer={`${total} audiences${tests > 0 ? ` · ${tests} test arms are listed in Tests` : ''}`}
          renderCell={(row, column) => {
            switch (column.key) {
              case 'audience':
                return (
                  <TwoLine
                    title={row.def.title ?? row.def._id}
                    subtitle={
                      row.withLocale ? `With locale ${row.withLocale}` : 'Source language only'
                    }
                  />
                )
              case 'rule':
                return (
                  <Text muted size={1}>
                    {ruleSentence(row.conditions)}
                  </Text>
                )
              case 'pages':
                return row.pages > 0 ? (
                  <Text size={1}>{row.pages}</Text>
                ) : (
                  <Badge tone="caution">Not used</Badge>
                )
              case 'source':
                return (
                  <Text muted size={1}>
                    Studio
                  </Text>
                )
              default:
                return (
                  <TwoLine
                    title={String(row.def.priority ?? 0)}
                    extra={
                      row.tie ? <ToneText tone="caution">Tie: set an order</ToneText> : undefined
                    }
                  />
                )
            }
          }}
        />
      )}
      <Callout title="Language comes first">
        An audience version without a locale is in the source language. Readers in another locale
        get a version in their own language first, then the audience version.
      </Callout>
    </ToolPage>
  )
}
