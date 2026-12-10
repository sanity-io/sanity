// P-T2 · What an audience sees (Personalization › Work). Pick a visitor by context (audience, market, locale); read
// each page as that visitor gets it, with the version that wins and why. Content never moves by surprise.
//
// Built from three shared pieces, none copied:
//  - live definitions and published versions from the workspace dataset;
//  - `servedLane` from the releases mock (Content Releases agent): most specific match, then priority, else Default,
//    with a live campaign added to every request (ambient);
//  - `fallbackChain` from the Localization plan (Localisation agent): a locale falls back to an earlier sibling, then
//    the source.
// How a locale fallback composes with an audience (Loyal customers · de-AT missing → Loyal customers · de-DE?) is an
// open question on seam S-T2. This view proposes: walk the locale chain and take the first version made for that
// locale; with none, serve what the visitor gets without a locale.
import {Badge, Box, Card, Flex, Heading, Select, Stack, Text} from '@sanity/ui'
import {useEffect, useMemo, useState, useSyncExternalStore} from 'react'
import {useClient} from 'sanity'

import {
  ambientConditions,
  type LaneEntry,
  servedLane,
  type VariantDefinition,
} from '../../_mock-lake/releases/contract'
import {getVersion, listReleases, subscribe} from '../../_mock-lake/releases/mockLake'
import {fallbackChain, LOCALE_DEFINITIONS_GROQ} from '../../localization/plan'

interface RawDefinition {
  _id: string
  title?: string
  priority?: number
  conditions: {name: string; value: string}[] | Record<string, string> | null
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
  "definitions": *[_type == "system.variant"]{_id, priority, "title": metadata.title, conditions},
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
            .map((d) => ({
              id: d._id,
              title: d.title ?? d._id,
              conditions: asRecord(d.conditions),
              priority: d.priority ?? 0,
            })),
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
  const ambient = ambientConditions(releases)

  // Published versions only: a draft is never served.
  const index = useMemo<LaneEntry[]>(() => {
    if (!data) return []
    const defs = new Map(data.definitions.map((d) => [d.id, d]))
    return data.versions
      .filter((v) => v.group && (!v.bundle || v.bundle === 'published') && defs.has(v.def))
      .map((v) => ({
        group: v.group as string,
        title: '',
        schemaType: '',
        lane: v.def,
        conditions: defs.get(v.def)?.conditions ?? {},
        hasPublished: true,
        hasDraft: false,
        validation: 'ok' as const,
      }))
  }, [data])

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

  // S-T2 R1 (Kim's draft, proposed): walk the locale chain first; at each locale, give the resolver ONLY the versions
  // made for that locale, so the most specific one wins there (Loyal·de-AT, then de-AT). A plain de-AT therefore beats
  // Loyal·de-DE: the reader's language comes before an audience preference. After the chain, versions without a
  // locale (the source language) are served, audience first: Loyal (en-US), then Default.
  function serve(group: string): Served {
    const definitions = data?.definitions ?? []
    const base = {group, releases, definitions}
    if (locale && data) {
      const order = data.locales
      const steps = [locale, ...fallbackChain(locale, order.slice(0, order.indexOf(locale)))]
      for (const [i, step] of steps.entries()) {
        const forStep = index.filter((e) => e.conditions.locale === step)
        const result = servedLane({...base, index: forStep, request: {...request, locale: step}})
        if (result.lane !== 'default')
          return {...result, locale: {kind: i === 0 ? 'own' : 'fallback', value: step}}
      }
      const sourceLanguage = index.filter((e) => e.conditions.locale === undefined)
      return {...servedLane({...base, index: sourceLanguage, request}), locale: {kind: 'none'}}
    }
    return servedLane({...base, index, request})
  }

  const titleOf = (lane: string) =>
    lane === 'default' ? 'Default' : (data?.definitions.find((d) => d.id === lane)?.title ?? lane)

  const rows = (data?.bases ?? []).map((base) => ({base, served: serve(base._id)}))
  const personalised = rows.filter((r) => r.served.lane !== 'default').length

  return (
    <Box padding={5}>
      <Stack gap={5}>
        <Stack gap={3}>
          <Flex gap={2}>
            <Badge>P-T2</Badge>
            <Badge tone="positive">Live versions</Badge>
            <Badge tone="caution">Campaign from releases mock</Badge>
          </Flex>
          <Heading as="h2" size={3}>
            What an audience sees
          </Heading>
          <Text muted size={1}>
            Describe a visitor, then read each page as they get it: the version that wins, and why.
            Only published versions are served.
          </Text>
        </Stack>

        <Card padding={3} radius={2} border>
          <Flex gap={3} align="flex-end" wrap="wrap">
            <Picker label="Audience" value={audience} onChange={setAudience}>
              {audienceOptions.map((o) => (
                <option key={`${o.key}:${o.value}`} value={`${o.key}:${o.value}`}>
                  {o.value}
                </option>
              ))}
            </Picker>
            <Picker label="Market" value={market} onChange={setMarket}>
              {marketOptions.map((o) => (
                <option key={`${o.key}:${o.value}`} value={`${o.key}:${o.value}`}>
                  {o.key === 'country' ? `${o.value} (country)` : o.value}
                </option>
              ))}
            </Picker>
            <Picker label="Locale" value={locale} onChange={setLocale}>
              {(data?.locales ?? []).map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </Picker>
            <Stack gap={2} style={{minWidth: 180}}>
              <Text muted size={0} weight="medium">
                Live now
              </Text>
              <Text size={1}>
                {ambient.campaign ? `campaign: ${ambient.campaign}` : 'No live campaign'}
              </Text>
            </Stack>
          </Flex>
        </Card>

        {error && (
          <Card padding={3} tone="critical" radius={2}>
            <Text size={1}>Could not read versions: {error}</Text>
          </Card>
        )}
        {!data && !error && (
          <Text muted size={1}>
            Loading pages…
          </Text>
        )}

        {data && (
          <Stack gap={2}>
            <Text muted size={1}>
              {personalised} of {rows.length} pages show this visitor a version. The rest show
              Default.
            </Text>
            <Card radius={2} border>
              <Stack>
                <Flex paddingX={3} paddingY={2} gap={3}>
                  <ColumnHead flex={2}>Page</ColumnHead>
                  <ColumnHead flex={2}>Served</ColumnHead>
                  <ColumnHead flex={4}>Why</ColumnHead>
                </Flex>
                {rows.map(({base, served}) => (
                  <Card key={base._id} borderTop paddingX={3} paddingY={2} data-sees-row={base._id}>
                    <Flex gap={3} align="flex-start">
                      <Box flex={2}>
                        <Text size={1}>{base.title}</Text>
                      </Box>
                      <Box flex={2}>
                        {served.lane === 'default' ? (
                          <Text muted size={1}>
                            Default
                          </Text>
                        ) : (
                          <Badge tone="primary">{titleOf(served.lane)}</Badge>
                        )}
                      </Box>
                      <Stack flex={4} gap={2}>
                        <Text muted size={1}>
                          {served.why}
                        </Text>
                        {served.locale?.kind === 'fallback' && (
                          <Text size={0} style={{color: 'var(--card-badge-caution-fg-color)'}}>
                            No {locale} version, so the {served.locale.value} one is served
                            (fallback).
                          </Text>
                        )}
                        {served.locale?.kind === 'none' && served.lane !== 'default' && (
                          <Text muted size={0}>
                            No version for {locale} or its fallbacks: shown without a locale
                            version.
                          </Text>
                        )}
                      </Stack>
                    </Flex>
                  </Card>
                ))}
              </Stack>
            </Card>
          </Stack>
        )}
      </Stack>
    </Box>
  )
}

function Picker(props: {
  label: string
  value: string
  onChange: (value: string) => void
  children: React.ReactNode
}) {
  return (
    <Stack gap={2} style={{minWidth: 180}}>
      <Text muted size={0} weight="medium">
        {props.label}
      </Text>
      <Select
        fontSize={1}
        value={props.value}
        onChange={(e) => props.onChange(e.currentTarget.value)}
      >
        <option value="">Any</option>
        {props.children}
      </Select>
    </Stack>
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
