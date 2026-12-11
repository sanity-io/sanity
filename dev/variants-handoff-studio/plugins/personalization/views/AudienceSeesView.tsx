// P-T2 · What an audience sees (Personalization › Work). Pick a visitor by context (audience, market, locale); read
// each page as that visitor gets it, with the version that wins and why. Content never moves by surprise.
//
// Built from three shared pieces, none copied:
//  - live definitions and published versions from the workspace dataset;
//  - `servedLane` from the releases mock (Content Releases agent): most specific match, then priority, else Default,
//    with live campaign releases looked at first for the readers in their scope (FUSE, 11 Dec);
//  - `fallbackChain` from the Localization plan (Localisation agent): a locale falls back to an earlier sibling, then
//    the source.
// How a locale fallback composes with an audience (Loyal customers · de-AT missing → Loyal customers · de-DE?) is an
// open question on seam S-T2. This view proposes: walk the locale chain and take the first version made for that
// locale; with none, serve what the visitor gets without a locale.
import {Badge, Card, Flex, Stack, Text} from '@sanity/ui'
import {useEffect, useMemo, useState, useSyncExternalStore} from 'react'
import {useClient} from 'sanity'

import {
  campaignOf,
  type LaneEntry,
  liveCampaignReleases,
  servedLane,
  type VariantDefinition,
} from '../../_mock-lake/releases/contract'
import {
  getVersion,
  laneIndex,
  listReleases,
  now,
  subscribe,
} from '../../_mock-lake/releases/mockLake'
import {fallbackChain, LOCALE_DEFINITIONS_GROQ} from '../../localization/plan'
import {
  type Column,
  DocumentCell,
  PickerMenu,
  ToneText,
  ToolCard,
  ToolPage,
  ToolTable,
  TwoLine,
} from '../../shell/ui'

interface RawDefinition {
  _id: string
  title?: string
  priority?: number
  conditions: {name: string; value: string}[] | Record<string, string> | null
  /** Markets (spec v0.4 M2b): a country's ISO code, a group's member codes. */
  iso?: string | null
  members?: string[] | null
}

interface VersionRow {
  group?: string
  def: string
  bundle?: string | null
}

interface BaseRow {
  _id: string
  title: string
}

const SEES_GROQ = `{
  "definitions": *[_type == "system.variant"]{_id, priority, "title": metadata.title, conditions, "iso": metadata.iso, "members": metadata.members},
  "locales": ${LOCALE_DEFINITIONS_GROQ},
  "versions": *[defined(_system.variant)]{"group": _system.group._ref, "def": _system.variant._ref, "bundle": _system.bundleId}
}`

const BASES_GROQ = `*[_id in $ids && !(_id in path("drafts.**")) && !(_id in path("versions.**"))
  && !(coalesce(title, name, "") match "ZZ*")]{_id, "title": coalesce(title, name, _id)} | order(title asc)`

const AUDIENCE_KEYS = ['audience', 'segment', 'tier']
const MARKET_KEYS = ['market', 'country']

function asRecord(conditions: RawDefinition['conditions']): Record<string, string> {
  if (!conditions) return {}
  if (Array.isArray(conditions)) return Object.fromEntries(conditions.map((c) => [c.name, c.value]))
  return conditions
}

/** The values a picker offers: every value stored for these keys, sorted. */
function valuesFor(defs: VariantDefinition[], keys: string[]): {key: string; value: string}[] {
  const seen = new Map<string, {key: string; value: string}>()
  for (const d of defs)
    for (const [key, value] of Object.entries(d.conditions))
      if (keys.includes(key)) seen.set(`${key}:${value}`, {key, value})
  return [...seen.values()].sort((a, b) => a.value.localeCompare(b.value))
}

interface Served {
  lane: string
  /** FUSE: set when the version comes from a live campaign release. */
  release?: string
  why: string
  /** How the locale was reached: its own version, a fallback locale, or none (no locale version on the chain). */
  locale?: {kind: 'own' | 'fallback' | 'none'; value?: string}
}

export function AudienceSeesView() {
  useSyncExternalStore(subscribe, getVersion)
  const client = useClient({apiVersion: '2025-02-19'})
  const [data, setData] = useState<{
    definitions: VariantDefinition[]
    locales: string[]
    versions: VersionRow[]
    bases: BaseRow[]
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [audience, setAudience] = useState('')
  const [market, setMarket] = useState('')
  const [locale, setLocale] = useState('')

  useEffect(() => {
    const raw = client.withConfig({perspective: 'raw', useCdn: false})
    let cancelled = false
    raw
      .fetch<{definitions: RawDefinition[]; locales: {locale: string}[]; versions: VersionRow[]}>(
        SEES_GROQ,
      )
      .then(async (result) => {
        const ids = [...new Set(result.versions.map((v) => v.group).filter(Boolean))]
        const bases = await raw.fetch<BaseRow[]>(BASES_GROQ, {ids})
        if (cancelled) return
        setData({
          definitions: result.definitions
            .filter((d) => !d.title?.startsWith('ZZ'))
            .map((d) => {
              // Dataset definitions can still be permutations until the MV reseed (M2): keep the full record.
              const conditions = asRecord(d.conditions)
              const [dimension = '', value = ''] = Object.entries(conditions)[0] ?? []
              return {
                id: d._id,
                title: d.title ?? d._id,
                dimension,
                value,
                conditions,
                priority: d.priority ?? 0,
                ...(d.iso ? {iso: d.iso} : {}),
                ...(d.members ? {members: d.members} : {}),
              }
            }),
          locales: result.locales.map((l) => l.locale),
          versions: result.versions,
          bases,
        })
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : String(err))
      })
    return () => {
      cancelled = true
    }
  }, [client])

  const releases = listReleases('enterprise')

  // Published versions, plus (FUSE B) the campaign lanes, keyed by each campaign's slug. The resolver serves them only
  // while their campaign is live. Until Kim's re-key lands in the Lake, they come from the releases mock (same book ids).
  const held = laneIndex('enterprise').filter((e) => campaignOf(e) !== undefined)
  const index = ((): LaneEntry[] => {
    if (!data) return []
    const defs = new Map(data.definitions.map((d) => [d.id, d]))
    const published = data.versions
      .filter((v) => v.group && (!v.bundle || v.bundle === 'published') && defs.has(v.def))
      .map((v) => ({
        group: v.group as string,
        title: '',
        schemaType: '',
        lane: v.def,
        definitions: [v.def],
        conditions: defs.get(v.def)?.conditions ?? {},
        hasPublished: true,
        hasDraft: false,
        validation: 'ok' as const,
      }))
    return [
      ...published,
      ...held.filter((h) => !published.some((p) => p.group === h.group && p.lane === h.lane)),
    ]
  })()

  const audienceOptions = useMemo(
    () => (data ? valuesFor(data.definitions, AUDIENCE_KEYS) : []),
    [data],
  )
  const marketOptions = useMemo(
    () => (data ? valuesFor(data.definitions, MARKET_KEYS) : []),
    [data],
  )

  const request = useMemo(() => {
    const r: Record<string, string> = {}
    const a = audienceOptions.find((o) => `${o.key}:${o.value}` === audience)
    const m = marketOptions.find((o) => `${o.key}:${o.value}` === market)
    if (a) r[a.key] = a.value
    if (m) r[m.key] = m.value
    return r
  }, [audience, market, audienceOptions, marketOptions])

  const order = data?.locales ?? []
  const localeChain = locale
    ? [locale, ...fallbackChain(locale, order.slice(0, order.indexOf(locale)))]
    : undefined
  // FUSE: the campaign releases live for this reader (schedule rows judged by the mock clock), highest priority first.
  const clock = now('enterprise')
  const live = liveCampaignReleases(
    releases,
    {conditions: request, localeChain},
    data?.definitions ?? [],
    clock,
  )
  const releaseTitle = (id?: string) => releases.find((r) => r._id === id)?.metadata.title ?? id

  // S-T2 R1 (decided 10 Dec, delegated): the reader's language comes first. The shared resolver walks the chain
  // (exact locale, then Kim's fallbackChain, then the source language), so preview and production use one rule.
  function serve(group: string): Served {
    const definitions = data?.definitions ?? []
    return servedLane({group, releases, index, definitions, request, localeChain, now: clock})
  }

  const titleOf = (lane: string) =>
    lane === 'default' ? 'Default' : (data?.definitions.find((d) => d.id === lane)?.title ?? lane)

  const rows = (data?.bases ?? []).map((base) => ({base, served: serve(base._id)}))
  const personalised = rows.filter((r) => r.served.lane !== 'default' || r.served.release).length

  const columns: Column[] = [
    {key: 'page', title: 'Page', width: 300},
    {key: 'served', title: 'Serves', width: 220},
    {key: 'locale', title: 'Locale', width: 150},
    {key: 'why', title: 'Why'},
  ]

  return (
    <ToolPage
      title="What an audience sees"
      subtitle="Describe a reader, then read each page as they get it: the version that wins, and why. Only published versions are served."
      note="P-T2 · live versions from this workspace's dataset · the live campaign comes from the releases mock"
    >
      <ToolCard padded>
        <Stack gap={4}>
          <Flex gap={4} align="flex-end">
            <PickerMenu
              id="sees-audience"
              label="Audience"
              value={audience}
              onChange={setAudience}
              emptyLabel="Any"
              options={audienceOptions.map((o) => ({value: `${o.key}:${o.value}`, title: o.value}))}
            />
            <PickerMenu
              id="sees-market"
              label="Market"
              value={market}
              onChange={setMarket}
              emptyLabel="Any"
              options={marketOptions.map((o) => ({
                value: `${o.key}:${o.value}`,
                title: o.key === 'country' ? `${o.value} (country)` : o.value,
              }))}
            />
            <PickerMenu
              id="sees-locale"
              label="Locale"
              value={locale}
              onChange={setLocale}
              emptyLabel="Any"
              options={(data?.locales ?? []).map((l) => ({value: l, title: l}))}
            />
          </Flex>
          <Flex gap={2} align="center">
            <Text muted size={1} weight="medium">
              Live now
            </Text>
            {live.length > 0 ? (
              live.map(({release, row}) => (
                <Badge key={release._id} tone="positive">
                  {release.metadata.title}
                  {row.id === 'everyone' ? '' : ` · ${row.title}`}
                </Badge>
              ))
            ) : (
              <Text muted size={1}>
                No live campaign
              </Text>
            )}
          </Flex>
        </Stack>
      </ToolCard>

      {error && (
        <Card padding={4} tone="critical" radius={3} border>
          <Text size={1}>Could not read versions: {error}</Text>
        </Card>
      )}
      {!data && !error && (
        <Text muted size={1}>
          Loading pages…
        </Text>
      )}

      {data && (
        <ToolTable
          columns={columns}
          rows={rows}
          rowKey={(row) => row.base._id}
          rowProps={(row) => ({'data-sees-row': row.base._id})}
          footer={`${personalised} of ${rows.length} pages show this reader a version. The rest show Default.`}
          renderCell={({base, served}, column) => {
            switch (column.key) {
              case 'page':
                return <DocumentCell title={base.title} subtitle="Published" />
              case 'served':
                return served.release ? (
                  <Badge tone="positive">
                    {releaseTitle(served.release)}
                    {served.lane === 'default' ? '' : ` · ${titleOf(served.lane)}`}
                  </Badge>
                ) : served.lane === 'default' ? (
                  <Badge>Default</Badge>
                ) : (
                  <Badge tone="primary">{titleOf(served.lane)}</Badge>
                )
              case 'locale':
                return served.locale && served.locale.kind !== 'none' ? (
                  <Badge>{served.locale.value}</Badge>
                ) : (
                  <Text muted size={1}>
                    Source
                  </Text>
                )
              default:
                return (
                  <TwoLine
                    title={
                      <span style={{color: 'var(--card-muted-fg-color)', fontWeight: 400}}>
                        {served.why}
                      </span>
                    }
                    extra={
                      locale && served.locale?.kind === 'fallback' ? (
                        <ToneText tone="caution">
                          No {locale} version, so the {served.locale.value} one is served.
                        </ToneText>
                      ) : locale && served.locale?.kind === 'none' && served.lane !== 'default' ? (
                        <Text muted size={1}>
                          No version for {locale} or its fallbacks: shown without a locale version.
                        </Text>
                      ) : undefined
                    }
                  />
                )
            }
          }}
        />
      )}
    </ToolPage>
  )
}
