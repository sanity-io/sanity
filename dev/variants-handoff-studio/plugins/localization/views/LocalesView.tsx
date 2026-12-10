// L-T2 · Locales and fallbacks (Localization › Set up). Lists the project's locales oldest first, the order the limit
// keeps them in, with how many documents each has. Under a limit, the locales past it are marked and "Add a locale"
// opens the upsell. Stage labels: locales and counts are open beta data (OB); the source locale, fallback chains,
// the limit and the locale vs market rules are proposed (new). Fallback editing is L6, at risk (Content Lake).
import {AddIcon} from '@sanity/icons/Add'
import {Badge, Button, Text} from '@sanity/ui'
import {useEffect, useState} from 'react'
import {useClient} from 'sanity'

import {Callout, type Column, ToolPage, ToolTable, TwoLine} from '../../shell/ui'
import {
  fallbackChain,
  LOCALE_DEFINITIONS_GROQ,
  localeLimit,
  planLabel,
  SOURCE_LOCALE,
  useLocalizationPlan,
} from '../plan'
import {UpsellCard} from '../UpsellCard'
import {AddLocaleForm} from './AddLocaleForm'
import {LoadState} from './parts'

const LOCALES_GROQ = `*[_type == "system.variant" && count(conditions) == 1 && conditions[0].name == "locale"]{
  _id, "documents": count(*[_system.variant._ref == ^._id])
}`

interface LocaleDef {
  _id: string
  _createdAt?: string
  locale: string
  title?: string
}

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function LocalesView() {
  const {plan} = useLocalizationPlan()
  const client = useClient({apiVersion: '2025-02-19'})
  const [data, setData] = useState<{locales: LocaleDef[]; counts: Map<string, number>} | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [asking, setAsking] = useState(false)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    const raw = client.withConfig({perspective: 'raw', useCdn: false})
    let cancelled = false
    Promise.all([
      // The tag changes after a locale is added, so the lists are read again.
      raw.fetch<LocaleDef[]>(LOCALE_DEFINITIONS_GROQ, {}, {tag: `locales-${reload}`}),
      raw.fetch<{_id: string; documents: number}[]>(LOCALES_GROQ, {}, {tag: `counts-${reload}`}),
    ])
      .then(([locales, counts]) => {
        if (cancelled) return
        setData({
          locales,
          counts: new Map(counts.map((c) => [c._id, c.documents])),
        })
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : String(err))
      })
    return () => {
      cancelled = true
    }
  }, [client, reload])

  const title = 'Locales and fallbacks'
  const note = "L-T2 · 21 May · live data from this workspace's dataset"
  if (error || !data) return <LoadState title={title} note={note} error={error} />

  const limit = localeLimit(plan)
  const atLimit = limit !== null && data.locales.length >= limit
  const rows: LocaleRow[] = [
    {kind: 'source', id: 'source', locale: SOURCE_LOCALE},
    ...data.locales.map((l, index) => ({
      kind: 'locale' as const,
      id: l._id,
      locale: l.locale,
      chain: fallbackChain(
        l.locale,
        data.locales.slice(0, index).map((e) => e.locale),
      ),
      documents: data.counts.get(l._id) ?? 0,
      added: l._createdAt,
      over: limit !== null && index >= limit,
    })),
  ]

  return (
    <ToolPage
      title={title}
      subtitle={`${planLabel(plan)} · ${
        limit === null
          ? `${data.locales.length} locales, no limit`
          : `${data.locales.length} of ${limit} locales`
      } · oldest first, the order the limit keeps them in`}
      actions={
        <Button
          icon={AddIcon}
          text="Add a locale"
          mode="default"
          tone="primary"
          fontSize={1}
          onClick={() => setAsking((open) => !open)}
        />
      }
      note={note}
    >
      {asking &&
        (atLimit ? (
          <UpsellCard />
        ) : (
          <AddLocaleForm
            existing={data.locales.map((l) => l.locale)}
            onCreated={() => {
              setAsking(false)
              setReload((n) => n + 1)
            }}
          />
        ))}

      <ToolTable
        title="Locales"
        count={data.locales.length}
        columns={COLUMNS}
        rows={rows}
        rowKey={(row) => row.id}
        renderCell={(row, column) => {
          if (row.kind === 'source') {
            if (column.key === 'locale') {
              return (
                <TwoLine
                  title={row.locale}
                  badges={
                    <>
                      <Badge>Source</Badge>
                      <Badge>new</Badge>
                    </>
                  }
                />
              )
            }
            if (column.key === 'documents') {
              return (
                <Text size={1} muted>
                  Base documents
                </Text>
              )
            }
            return column.key === 'fallback' ? (
              <Text size={1} muted>
                —
              </Text>
            ) : null
          }
          switch (column.key) {
            case 'locale':
              return <TwoLine title={row.locale} />
            case 'fallback':
              return <Text size={1}>{row.chain.join(' → ')}</Text>
            case 'documents':
              return <Text size={1}>{row.documents}</Text>
            case 'added':
              return (
                <Text size={1} muted>
                  {row.added ? dateFormat.format(new Date(row.added)) : ''}
                </Text>
              )
            default:
              return row.over ? <Badge tone="caution">Over the {limit}-locale limit</Badge> : null
          }
        }}
        footer="Fallback chains are read only. Editing them (L6) needs fallback chains in Content Lake, which has no plan yet."
      />

      <Callout title="Locale or market?" badge={<Badge>new · proposal (L5)</Badge>}>
        A locale is a language and region for readers: translate the words. A market is a place with
        its own offer, price or policy: that is Personalization. A locale variant cannot change a
        field the base locks for every language, such as a price.
      </Callout>
    </ToolPage>
  )
}

type LocaleRow =
  | {kind: 'source'; id: string; locale: string}
  | {
      kind: 'locale'
      id: string
      locale: string
      chain: string[]
      documents: number
      added?: string
      over: boolean
    }

const COLUMNS: Column[] = [
  {key: 'locale', title: 'Locale', width: 200},
  {key: 'fallback', title: 'Falls back to'},
  {key: 'documents', title: 'Documents', width: 140},
  {key: 'added', title: 'Added', width: 140},
  {key: 'status', title: 'Plan', width: 220},
]
