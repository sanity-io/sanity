// L-T1 · Translation coverage, the Localization tool's home. Reads the workspace dataset (raw perspective):
// locale definitions are `system.variant` documents whose only condition is `locale`; a translation is a variant
// version whose `_system.variant` points at one of them, grouped to its base by `_system.group`.
// Stage labels: rows and cells are open beta data (OB); the locale limit and upsell are proposed (new).
import {Badge, Box, Card, Flex, Heading, Spinner, Stack, Text} from '@sanity/ui'
import {type ReactNode, useEffect, useMemo, useState} from 'react'
import {useClient} from 'sanity'
import {IntentLink} from 'sanity/router'

import {
  canSync,
  LOCALE_DEFINITIONS_GROQ,
  localeLimit,
  planLabel,
  useLocalizationPlan,
} from '../plan'
import {UpsellCard} from '../UpsellCard'
import {localizationAttention, NeedsAttention} from './NeedsAttention'

const COVERAGE_GROQ = `{
  "locales": ${LOCALE_DEFINITIONS_GROQ},
  "versions": *[defined(_system.variant) && _system.variant._ref in *[
    _type == "system.variant" && count(conditions) == 1 && conditions[0].name == "locale"
  ]._id]{_id, "group": _system.group._ref, "def": _system.variant._ref, "bundle": _system.bundleId}
}`

// Test fixtures ("ZZ …") stay out of review lists.
const BASES_GROQ = `*[_id in $ids && !(_id in path("drafts.**")) && !(_id in path("versions.**"))
  && !(coalesce(title, name, "") match "ZZ*")]{
  _id, _type, "title": coalesce(title, name, _id)
} | order(title asc)`

interface LocaleDef {
  _id: string
  locale: string
  title?: string
}
interface VersionRow {
  _id: string
  group: string
  def: string
  bundle?: string | null
}
interface BaseRow {
  _id: string
  _type: string
  title: unknown
}
type CellState = 'published' | 'draft' | 'release'

const CELL_WORDS: Record<CellState, string> = {
  published: 'Published',
  draft: 'Draft',
  release: 'In release',
}
const CELL_TONE: Record<CellState, 'positive' | 'caution' | 'primary'> = {
  published: 'positive',
  draft: 'caution',
  release: 'primary',
}

function cellState(bundle: string | null | undefined): CellState {
  if (!bundle || bundle === 'published') return 'published'
  if (bundle === 'drafts') return 'draft'
  return 'release'
}

/** Published beats draft beats release when a locale has more than one version of a document. */
const RANK: Record<CellState, number> = {published: 0, draft: 1, release: 2}

export function CoverageView() {
  const {plan} = useLocalizationPlan()
  const client = useClient({apiVersion: '2025-02-19'})
  const [data, setData] = useState<{
    locales: LocaleDef[]
    versions: VersionRow[]
    bases: BaseRow[]
  } | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const raw = client.withConfig({perspective: 'raw', useCdn: false})
    let cancelled = false
    raw
      .fetch<{locales: LocaleDef[]; versions: VersionRow[]}>(COVERAGE_GROQ)
      .then(async ({locales, versions}) => {
        const ids = [...new Set(versions.map((v) => v.group).filter(Boolean))]
        const bases = await raw.fetch<BaseRow[]>(BASES_GROQ, {ids})
        if (!cancelled) setData({locales, versions, bases})
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : String(err))
      })
    return () => {
      cancelled = true
    }
  }, [client])

  const limit = localeLimit(plan)

  const cells = useMemo(() => {
    const map = new Map<string, CellState>()
    for (const v of data?.versions ?? []) {
      const key = `${v.group}::${v.def}`
      const next = cellState(v.bundle)
      const prev = map.get(key)
      if (!prev || RANK[next] < RANK[prev]) map.set(key, next)
    }
    return map
  }, [data])

  if (error) {
    return (
      <Box padding={5}>
        <Card padding={3} tone="critical" radius={2}>
          <Text size={1}>Could not read coverage: {error}</Text>
        </Card>
      </Box>
    )
  }
  if (!data) {
    return (
      <Flex padding={5} justify="center">
        <Spinner muted />
      </Flex>
    )
  }

  // Kept by age (oldest first), then shown in alphabetical order.
  const shown = (limit === null ? data.locales : data.locales.slice(0, limit)).toSorted((a, b) =>
    a.locale.localeCompare(b.locale),
  )
  const over = limit === null ? 0 : Math.max(0, data.locales.length - limit)
  const missing = data.bases.length * shown.length - countIn(cells, data.bases, shown)
  const attention = localizationAttention({
    locales: shown.map((l) => l.locale),
    overLimit: limit === null ? [] : data.locales.slice(limit).map((l) => l.locale),
    documents: data.bases.length,
    translated: new Map(
      shown.map((l) => [
        l.locale,
        data.bases.filter((b) => cells.has(`${b._id}::${l._id}`)).length,
      ]),
    ),
    draftsOnly: new Map(
      shown.map((l) => [
        l.locale,
        data.bases.filter((b) => cells.get(`${b._id}::${l._id}`) === 'draft').length,
      ]),
    ),
  })

  return (
    <Box padding={5}>
      <Stack gap={5}>
        <Stack gap={3}>
          <Flex gap={2} align="center">
            <Badge>L-T1</Badge>
            <Badge tone="primary">21 May</Badge>
          </Flex>
          <Heading as="h2" size={3}>
            Translation coverage
          </Heading>
          <Text size={1} muted>
            {planLabel(plan)} ·{' '}
            {limit === null
              ? `${data.locales.length} locales, no limit`
              : `${data.locales.length} of ${limit} locales`}{' '}
            · {data.bases.length} documents with translations · {missing} missing
          </Text>
        </Stack>

        {over > 0 && (
          <Card padding={3} radius={2} border tone="caution">
            <Text size={1}>
              This project has {data.locales.length} locales, {over} over the {limit}-locale limit.
              Editors can still read {over === 1 ? 'it' : 'them'}, but the tool shows the first{' '}
              {limit}.
            </Text>
          </Card>
        )}
        {limit !== null && <UpsellCard />}

        <NeedsAttention items={attention} sync={canSync(plan)} />

        <Card border radius={2} overflow="auto">
          <table style={{borderCollapse: 'collapse', width: '100%'}}>
            <thead>
              <tr>
                <Th>Document · source en-US</Th>
                {shown.map((l) => (
                  <Th key={l._id}>{l.locale}</Th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.bases.map((base) => (
                <tr key={base._id} style={{borderTop: '1px solid var(--card-border-color)'}}>
                  <Td>
                    <IntentLink intent="edit" params={{id: base._id, type: base._type}}>
                      <Text size={1}>{typeof base.title === 'string' ? base.title : base._id}</Text>
                    </IntentLink>
                  </Td>
                  {shown.map((l) => {
                    const state = cells.get(`${base._id}::${l._id}`)
                    return (
                      <Td key={l._id}>
                        {state ? (
                          <Badge tone={CELL_TONE[state]}>{CELL_WORDS[state]}</Badge>
                        ) : (
                          <Text size={1} muted>
                            Missing
                          </Text>
                        )}
                      </Td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </Stack>
    </Box>
  )
}

function countIn(cells: Map<string, CellState>, bases: BaseRow[], locales: LocaleDef[]): number {
  let n = 0
  for (const b of bases) for (const l of locales) if (cells.has(`${b._id}::${l._id}`)) n++
  return n
}

function Th({children}: {children: ReactNode}) {
  return (
    <th style={{textAlign: 'left', padding: '8px 12px', whiteSpace: 'nowrap'}}>
      <Text size={1} weight="medium" muted>
        {children}
      </Text>
    </th>
  )
}

function Td({children}: {children: ReactNode}) {
  return <td style={{padding: '8px 12px', verticalAlign: 'middle'}}>{children}</td>
}
