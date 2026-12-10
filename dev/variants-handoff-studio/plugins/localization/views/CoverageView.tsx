// L-T1 · Translation coverage, the Localization tool's home. Reads the workspace dataset (raw perspective):
// locale definitions are `system.variant` documents whose only condition is `locale`; a translation is a variant
// version whose `_system.variant` points at one of them, grouped to its base by `_system.group`.
// Stage labels: rows and cells are open beta data (OB); the locale limit and upsell are proposed (new).
import {Badge, Text} from '@sanity/ui'
import {useEffect, useMemo, useState} from 'react'
import {useClient} from 'sanity'
import {IntentLink} from 'sanity/router'

import {Callout, type Column, DocumentCell, ToolPage, ToolTable} from '../../shell/ui'
import {
  canSync,
  LOCALE_DEFINITIONS_GROQ,
  localeLimit,
  planLabel,
  SOURCE_LOCALE,
  useLocalizationPlan,
} from '../plan'
import {UpsellCard} from '../UpsellCard'
import {localizationAttention, NeedsAttention} from './NeedsAttention'
import {LoadState, LocaleTiles} from './parts'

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

  const title = 'Translation coverage'
  const note = "L-T1 · 21 May · live data from this workspace's dataset"
  if (error || !data) return <LoadState title={title} note={note} error={error} />

  // Kept by age (oldest first), then shown in alphabetical order.
  const shown = (limit === null ? data.locales : data.locales.slice(0, limit)).toSorted((a, b) =>
    a.locale.localeCompare(b.locale),
  )
  const over = limit === null ? 0 : Math.max(0, data.locales.length - limit)
  const missing = data.bases.length * shown.length - countIn(cells, data.bases, shown)
  const count = (l: LocaleDef, state?: CellState) =>
    data.bases.filter((b) => {
      const cell = cells.get(`${b._id}::${l._id}`)
      return state ? cell === state : cell !== undefined
    }).length
  const attention = localizationAttention({
    locales: shown.map((l) => l.locale),
    overLimit: limit === null ? [] : data.locales.slice(limit).map((l) => l.locale),
    documents: data.bases.length,
    translated: new Map(shown.map((l) => [l.locale, count(l)])),
    draftsOnly: new Map(shown.map((l) => [l.locale, count(l, 'draft')])),
  })

  const columns: Column[] = [
    {key: 'document', title: `Document · source ${SOURCE_LOCALE}`},
    ...shown.map((l) => ({key: l._id, title: l.locale, width: 128})),
  ]

  return (
    <ToolPage
      title={title}
      subtitle={`${planLabel(plan)} · ${
        limit === null
          ? `${data.locales.length} locales, no limit`
          : `${data.locales.length} of ${limit} locales`
      } · ${data.bases.length} documents with translations · ${missing} missing`}
      note={note}
    >
      {over > 0 && (
        <Callout title="Over the locale limit" badge={<Badge tone="caution">{over} hidden</Badge>}>
          This project has {data.locales.length} locales, {over} over the {limit}-locale limit.
          Editors can still read {over === 1 ? 'it' : 'them'}, but the tool shows the first {limit}.
        </Callout>
      )}
      {limit !== null && <UpsellCard />}

      <LocaleTiles
        tiles={shown.map((l) => ({
          locale: l.locale,
          published: count(l, 'published'),
          drafts: count(l, 'draft'),
          documents: data.bases.length,
        }))}
      />

      <NeedsAttention items={attention} sync={canSync(plan)} />

      <ToolTable
        title="Documents"
        count={data.bases.length}
        columns={columns}
        rows={data.bases}
        rowKey={(base) => base._id}
        renderCell={(base, column) => {
          if (column.key === 'document') {
            return (
              <DocumentCell
                title={
                  <IntentLink intent="edit" params={{id: base._id, type: base._type}}>
                    {typeof base.title === 'string' ? base.title : base._id}
                  </IntentLink>
                }
                subtitle={base._type}
              />
            )
          }
          const state = cells.get(`${base._id}::${column.key}`)
          return state ? (
            <Badge tone={CELL_TONE[state]}>{CELL_WORDS[state]}</Badge>
          ) : (
            <Text size={1} muted>
              Missing
            </Text>
          )
        }}
        empty="No document has a translation yet."
      />
    </ToolPage>
  )
}

function countIn(cells: Map<string, CellState>, bases: BaseRow[], locales: LocaleDef[]): number {
  let n = 0
  for (const b of bases) for (const l of locales) if (cells.has(`${b._id}::${l._id}`)) n++
  return n
}
