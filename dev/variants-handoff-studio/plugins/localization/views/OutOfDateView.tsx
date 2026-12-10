// L-T5 · Out of date (Localization › Work), the L7 board. Enterprise only: field-level sync is an Enterprise feature
// (Faheem, 10 Dec 2026), and "out of date" only means something when a translation follows its source.
//
// What it reads today: a translation is listed when its source document was edited after the translation was last
// edited (`_updatedAt` of the published source vs the locale version). That is a per-document approximation.
// Per-field staleness ("price and blurb changed") needs a stored source revision on the translation (ROM CL7
// `basedOn`), which Content Lake has not planned; the view says so. "Behind since" uses the shared prototype clock.
// Stage labels: timestamps are open beta data (OB); the rule and the Enterprise gate are proposed (new).
import {Badge, Box, Card, Flex, Heading, Spinner, Stack, Text} from '@sanity/ui'
import {type ReactNode, useEffect, useMemo, useState, useSyncExternalStore} from 'react'
import {useClient} from 'sanity'
import {IntentLink} from 'sanity/router'

import {getClockVersion, getNow, subscribeClock} from '../../_mock-lake/clock'
import {canSync, clockFor, LOCALE_DEFINITIONS_GROQ, localeLimit, useLocalizationPlan} from '../plan'

const ROWS_GROQ = `*[defined(_system.variant) && _system.variant._ref in *[
  _type == "system.variant" && count(conditions) == 1 && conditions[0].name == "locale"
]._id && (!defined(_system.bundleId) || _system.bundleId == "published")]{
  _id, _updatedAt, "def": _system.variant._ref, "group": _system.group._ref,
  "base": *[_id == ^._system.group._ref][0]{_id, _type, _updatedAt, "title": coalesce(title, name, _id)}
}`

interface Row {
  _id: string
  _updatedAt: string
  def: string
  group: string
  base?: {_id: string; _type: string; _updatedAt: string; title: unknown}
}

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
  const [data, setData] = useState<{rows: Row[]; locales: {_id: string; locale: string}[]} | null>(
    null,
  )
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const raw = client.withConfig({perspective: 'raw', useCdn: false})
    let cancelled = false
    Promise.all([
      raw.fetch<Row[]>(ROWS_GROQ),
      raw.fetch<{_id: string; locale: string}[]>(LOCALE_DEFINITIONS_GROQ),
    ])
      .then(([rows, locales]) => {
        if (!cancelled) setData({rows, locales})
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
    return data.rows
      .filter(
        (r) =>
          r.base && localeOf.has(r.def) && Date.parse(r.base._updatedAt) > Date.parse(r._updatedAt),
      )
      .map((r) => ({...r, locale: localeOf.get(r.def) ?? '', since: r.base?._updatedAt ?? ''}))
      .toSorted((a, b) => Date.parse(a.since) - Date.parse(b.since))
  }, [data, plan])

  if (error) {
    return (
      <Box padding={5}>
        <Card padding={3} tone="critical" radius={2}>
          <Text size={1}>Could not read translations: {error}</Text>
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

  return (
    <Box padding={5} style={{maxWidth: 1080}}>
      <Stack gap={5}>
        <Header />
        <Text size={1} muted>
          {behind.length === 0
            ? 'Every published translation is newer than its source.'
            : `${behind.length} published ${behind.length === 1 ? 'translation is' : 'translations are'} older than ${behind.length === 1 ? 'its' : 'their'} source. Readers see the translation, not the newer source.`}
        </Text>

        {behind.length > 0 && (
          <Card border radius={2} overflow="auto">
            <table style={{borderCollapse: 'collapse', width: '100%'}}>
              <thead>
                <tr>
                  <Th>Document</Th>
                  <Th>Locale</Th>
                  <Th>Source changed</Th>
                  <Th>Behind for</Th>
                </tr>
              </thead>
              <tbody>
                {behind.map((r) => {
                  const days = Math.max(
                    0,
                    Math.floor((Date.parse(now) - Date.parse(r.since)) / DAY),
                  )
                  return (
                    <tr key={r._id} style={{borderTop: '1px solid var(--card-border-color)'}}>
                      <Td>
                        <IntentLink intent="edit" params={{id: r.group, type: r.base?._type}}>
                          <Text size={1}>
                            {typeof r.base?.title === 'string' ? r.base.title : r.group}
                          </Text>
                        </IntentLink>
                      </Td>
                      <Td>
                        <Text size={1} weight="medium">
                          {r.locale}
                        </Text>
                      </Td>
                      <Td>
                        <Text size={1} muted>
                          {dateFormat.format(new Date(r.since))}
                        </Text>
                      </Td>
                      <Td>
                        <Badge tone={days > 30 ? 'caution' : 'default'}>
                          {days === 0 ? 'Today' : `${days} ${days === 1 ? 'day' : 'days'}`}
                        </Badge>
                      </Td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Card>
        )}

        <Text size={1} muted>
          Compared per document: the source was edited after the translation. Which fields changed
          needs the translation to store the source revision it was made from (Content Lake, not
          planned yet).
        </Text>
      </Stack>
    </Box>
  )
}

/** Free and Growth: translations are independent copies, so nothing goes out of date. Explain, then upsell. */
function SyncIsEnterprise() {
  return (
    <Box padding={5} style={{maxWidth: 820}}>
      <Stack gap={5}>
        <Header />
        <Text size={1}>
          On your plan each translation is its own copy. When you edit the source, translations keep
          their text until someone edits them, and this tool does not track which ones fall behind.
        </Text>
        <Card padding={3} radius={2} border tone="primary" data-testid="localization-sync-upsell">
          <Stack gap={3}>
            <Flex gap={2} align="center">
              <Text size={1} weight="semibold">
                Field sync between languages is on Enterprise
              </Text>
              <Badge>new</Badge>
            </Flex>
            <Text size={1} muted>
              Source changes reach every translation until a translator changes the field. Fields
              like price can be locked for every language. This list shows what fell behind and
              since when.
            </Text>
          </Stack>
        </Card>
        <Text size={1} muted>
          Coverage still shows which documents have no translation.
        </Text>
      </Stack>
    </Box>
  )
}

function Header() {
  return (
    <Stack gap={3}>
      <Flex gap={2} align="center">
        <Badge>L-T5</Badge>
        <Badge tone="primary">21 May · Enterprise</Badge>
      </Flex>
      <Heading as="h2" size={3}>
        Out of date
      </Heading>
    </Stack>
  )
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
