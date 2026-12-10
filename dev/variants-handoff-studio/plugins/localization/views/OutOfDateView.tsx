// L-T5 · Out of date (Localization › Work), the L7 board. Enterprise only: field-level sync is an Enterprise feature
// (Faheem, 10 Dec 2026), and "out of date" only means something when a translation follows its source.
//
// What it reads today: a translation is listed when its source document was edited after the translation was last
// edited (`_updatedAt` of the published source vs the locale version). That is a per-document approximation.
// Per-field staleness ("price and blurb changed") needs a stored source revision on the translation (ROM CL7
// `basedOn`), which Content Lake has not planned; the view says so. "Behind since" uses the shared prototype clock.
// Stage labels: timestamps are open beta data (OB); the rule and the Enterprise gate are proposed (new).
import {Badge, Card, Flex, Stack, Text} from '@sanity/ui'
import {useEffect, useMemo, useState, useSyncExternalStore} from 'react'
import {useClient} from 'sanity'
import {IntentLink} from 'sanity/router'

import {getClockVersion, getNow, subscribeClock} from '../../_mock-lake/clock'
import {type Column, DocumentCell, ToolPage, ToolTable} from '../../shell/ui'
import {type StoredDefinition, versionDefinitions, type VersionSystem} from '../../shell/versions'
import {canSync, clockFor, LOCALE_DEFINITIONS_GROQ, localeLimit, useLocalizationPlan} from '../plan'
import {LoadState} from './parts'

// Every published variant version, read through its definition set (M3): a version with exactly one locale in its set
// is a translation, alone (de-DE) or with others (de-DE · Loyal customers). Each version is its own row, so a composed
// version that fell behind shows next to the plain one (MV-D C8, Winterhold).
const ROWS_GROQ = `{
  "definitions": *[_type == "system.variant"]{_id, conditions, metadata},
  "rows": *[_id in path("versions.**") && defined(_system.group)
    && (!defined(_system.bundleId) || _system.bundleId == "published")]{
    _id, _updatedAt, "system": _system{variant, variants}, "group": _system.group._ref,
    "base": *[_id == ^._system.group._ref][0]{_id, _type, _updatedAt, "title": coalesce(title, name, _id)}
  }
}`

interface Row {
  _id: string
  _updatedAt: string
  system?: VersionSystem
  group: string
  base?: {_id: string; _type: string; _updatedAt: string; title: unknown}
}
type Definition = StoredDefinition & {metadata?: {type?: string; title?: string}}

const DAY = 24 * 60 * 60 * 1000
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function OutOfDateView() {
  const {plan} = useLocalizationPlan()
  if (!canSync(plan)) return <SyncIsEnterprise />
  return <OutOfDateList />
}

function OutOfDateList() {
  const {plan} = useLocalizationPlan()
  const client = useClient({apiVersion: '2025-02-19'})
  useSyncExternalStore(subscribeClock, getClockVersion)
  const now = getNow(clockFor(plan))
  const [data, setData] = useState<{
    rows: Row[]
    definitions: Definition[]
    locales: {_id: string; locale: string}[]
  } | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const raw = client.withConfig({perspective: 'raw', useCdn: false})
    let cancelled = false
    Promise.all([
      raw.fetch<{rows: Row[]; definitions: Definition[]}>(ROWS_GROQ),
      raw.fetch<{_id: string; locale: string}[]>(LOCALE_DEFINITIONS_GROQ),
    ])
      .then(([{rows, definitions}, locales]) => {
        if (!cancelled) setData({rows, definitions, locales})
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : String(err))
      })
    return () => {
      cancelled = true
    }
  }, [client])

  const behind = useMemo(() => {
    if (!data) return []
    const limit = localeLimit(plan)
    const kept = limit === null ? data.locales : data.locales.slice(0, limit)
    const localeOf = new Map(kept.map((l) => [l._id, l.locale]))
    const titleOf = new Map(
      data.definitions.map((d) => [
        d._id,
        d.metadata?.title ?? d._id.replace(/^_\.variants\./, ''),
      ]),
    )
    return (
      data.rows
        .flatMap((r) => {
          if (!r.base || Date.parse(r.base._updatedAt) <= Date.parse(r._updatedAt)) return []
          const {ids} = versionDefinitions(r.system, data.definitions)
          const locales = ids.filter((id) => localeOf.has(id))
          if (locales.length !== 1) return []
          const others = ids.filter((id) => id !== locales[0]).map((id) => titleOf.get(id) ?? id)
          return [
            {...r, locale: localeOf.get(locales[0]) ?? '', set: others, since: r.base._updatedAt},
          ]
        })
        // Oldest change first; within one document, the plain locale before the composed versions.
        .toSorted(
          (a, b) => Date.parse(a.since) - Date.parse(b.since) || a.set.length - b.set.length,
        )
    )
  }, [data, plan])

  const note = `L-T5 · 21 May · Enterprise · live data from this workspace's dataset · prototype clock ${dateFormat.format(new Date(now))}`
  if (error || !data) return <LoadState title={TITLE} note={note} error={error} />

  return (
    <ToolPage
      title={TITLE}
      subtitle={
        behind.length === 0
          ? 'Every published translation is newer than its source.'
          : `${behind.length} published ${behind.length === 1 ? 'translation is' : 'translations are'} older than ${behind.length === 1 ? 'its' : 'their'} source. Readers see the translation, not the newer source.`
      }
      note={note}
    >
      <ToolTable
        title="Behind their source"
        count={behind.length}
        columns={COLUMNS}
        rows={behind}
        rowKey={(r) => r._id}
        renderCell={(r, column) => {
          switch (column.key) {
            case 'document':
              return (
                <DocumentCell
                  title={
                    <IntentLink intent="edit" params={{id: r.group, type: r.base?._type}}>
                      {typeof r.base?.title === 'string' ? r.base.title : r.group}
                    </IntentLink>
                  }
                  subtitle={r.base?._type}
                />
              )
            case 'locale':
              return (
                <Stack gap={2}>
                  <Text size={1} weight="medium">
                    {r.locale}
                  </Text>
                  {r.set.length > 0 && (
                    <Text size={1} muted>
                      with {r.set.join(' · ')}
                    </Text>
                  )}
                </Stack>
              )
            case 'changed':
              return (
                <Text size={1} muted>
                  {dateFormat.format(new Date(r.since))}
                </Text>
              )
            default: {
              const days = Math.max(0, Math.floor((Date.parse(now) - Date.parse(r.since)) / DAY))
              return (
                <Badge tone={days > 30 ? 'caution' : 'default'}>
                  {days === 0 ? 'Today' : `${days} ${days === 1 ? 'day' : 'days'}`}
                </Badge>
              )
            }
          }
        }}
        empty="Nothing is behind. When a source is edited after its translation, it shows here."
        footer="Compared per document: the source was edited after the translation. Which fields changed needs the translation to store the source revision it was made from (Content Lake, not planned yet)."
      />
    </ToolPage>
  )
}

const TITLE = 'Out of date'
const COLUMNS: Column[] = [
  {key: 'document', title: 'Document'},
  {key: 'locale', title: 'Locale', width: 200},
  {key: 'changed', title: 'Source changed', width: 180},
  {key: 'behind', title: 'Behind for', width: 160},
]

/** Free and Growth: translations are independent copies, so nothing goes out of date. Explain, then upsell. */
function SyncIsEnterprise() {
  return (
    <ToolPage
      title={TITLE}
      subtitle="On your plan each translation is its own copy. When you edit the source, translations keep their text until someone edits them, and this tool does not track which ones fall behind."
      note="L-T5 · 21 May · Enterprise only"
    >
      <Card padding={4} radius={3} border tone="primary" data-testid="localization-sync-upsell">
        <Stack gap={3}>
          <Flex gap={2} align="center">
            <Text size={1} weight="semibold">
              Field sync between languages is on Enterprise
            </Text>
            <Badge>new</Badge>
          </Flex>
          <Text size={1} muted>
            Source changes reach every translation until a translator changes the field. Fields like
            price can be locked for every language. This list shows what fell behind and since when.
          </Text>
        </Stack>
      </Card>
      <Text size={1} muted>
        Coverage still shows which documents have no translation.
      </Text>
    </ToolPage>
  )
}
