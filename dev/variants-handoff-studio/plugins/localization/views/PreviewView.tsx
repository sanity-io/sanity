// L-T4 · Preview a locale (Localization › Work). Pick a locale; for every document, see what a reader in that locale
// gets: its own translation, a fallback's, or the source. Readers only see published versions, so a draft
// translation is named but does not count. The switch inside the document pane (L-T3) is Studio editor work, outside
// this tooling branch. Stage labels: versions are open beta data (OB); the fallback chain is proposed (new).
import {Badge, Box, Button, Card, Flex, Heading, Spinner, Stack, Text} from '@sanity/ui'
import {type ReactNode, useEffect, useMemo, useState} from 'react'
import {useClient} from 'sanity'
import {IntentLink, useRouter} from 'sanity/router'

import {useToolItem} from '../../shell/ToolShell'
import {
  fallbackChain,
  LOCALE_DEFINITIONS_GROQ,
  localeLimit,
  SOURCE_LOCALE,
  useLocalizationPlan,
} from '../plan'

const PREVIEW_GROQ = `{
  "locales": ${LOCALE_DEFINITIONS_GROQ},
  "versions": *[defined(_system.variant) && _system.variant._ref in *[
    _type == "system.variant" && count(conditions) == 1 && conditions[0].name == "locale"
  ]._id]{"group": _system.group._ref, "def": _system.variant._ref, "bundle": _system.bundleId}
}`

// Test fixtures ("ZZ …") stay out of review lists.
const BASES_GROQ = `*[_id in $ids && !(_id in path("drafts.**")) && !(_id in path("versions.**"))
  && !(coalesce(title, name, "") match "ZZ*")]{_id, _type, "title": coalesce(title, name, _id)} | order(title asc)`

interface LocaleDef {
  _id: string
  locale: string
}
interface VersionRow {
  group: string
  def: string
  bundle?: string | null
}
interface BaseRow {
  _id: string
  _type: string
  title: unknown
}

type Outcome = {kind: 'own'; locale: string} | {kind: 'fallback'; locale: string} | {kind: 'source'}

const isPublished = (bundle: string | null | undefined) => !bundle || bundle === 'published'

export function PreviewView() {
  const {plan} = useLocalizationPlan()
  const client = useClient({apiVersion: '2025-02-19'})
  const [data, setData] = useState<{
    locales: LocaleDef[]
    versions: VersionRow[]
    bases: BaseRow[]
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  // The locale comes from the address (/preview/de-AT), so a link from Needs attention opens on it.
  const picked = useToolItem()
  const router = useRouter()

  useEffect(() => {
    const raw = client.withConfig({perspective: 'raw', useCdn: false})
    let cancelled = false
    raw
      .fetch<{locales: LocaleDef[]; versions: VersionRow[]}>(PREVIEW_GROQ)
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

  const index = useMemo(() => {
    const byDef = new Map((data?.locales ?? []).map((l) => [l._id, l.locale]))
    const published = new Set<string>()
    const drafts = new Set<string>()
    for (const v of data?.versions ?? []) {
      const locale = byDef.get(v.def)
      if (!locale) continue
      ;(isPublished(v.bundle) ? published : drafts).add(`${v.group}::${locale}`)
    }
    return {published, drafts}
  }, [data])

  if (error) {
    return (
      <Box padding={5}>
        <Card padding={3} tone="critical" radius={2}>
          <Text size={1}>Could not read the preview: {error}</Text>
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

  // Under a plan limit, only the locales the project keeps (oldest first) can be previewed.
  const limit = localeLimit(plan)
  const all = data.locales.map((l) => l.locale)
  const order = limit === null ? all : all.slice(0, limit)
  const locale = picked && order.includes(picked) ? picked : order[0]
  const chain = locale ? fallbackChain(locale, order.slice(0, order.indexOf(locale))) : []

  function outcome(baseId: string): Outcome {
    if (index.published.has(`${baseId}::${locale}`)) return {kind: 'own', locale}
    for (const next of chain) {
      if (next === SOURCE_LOCALE) return {kind: 'source'}
      if (index.published.has(`${baseId}::${next}`)) return {kind: 'fallback', locale: next}
    }
    return {kind: 'source'}
  }

  const outcomes = data.bases.map((base) => ({base, result: outcome(base._id)}))
  const own = outcomes.filter((o) => o.result.kind === 'own').length

  return (
    <Box padding={5} style={{maxWidth: 1080}}>
      <Stack gap={5}>
        <Stack gap={3}>
          <Flex gap={2} align="center">
            <Badge>L-T4</Badge>
            <Badge tone="primary">GA · 19 Mar</Badge>
          </Flex>
          <Heading as="h2" size={3}>
            Preview a locale
          </Heading>
          <Text size={1} muted>
            What a reader in a locale sees, document by document. Only published versions reach
            readers.
          </Text>
        </Stack>

        <Flex gap={1} wrap="wrap">
          {order.map((l) => (
            <Button
              key={l}
              text={l}
              fontSize={1}
              padding={2}
              mode={l === locale ? 'default' : 'ghost'}
              onClick={() => router.navigate({view: 'preview', item: l})}
            />
          ))}
        </Flex>

        {locale && (
          <Text size={1} muted>
            Readers in {locale} see their own translation where one is published, then{' '}
            {chain.join(', then ')}. {own} of {outcomes.length} documents have their own {locale}{' '}
            translation.
          </Text>
        )}

        <Card border radius={2} overflow="auto">
          <table style={{borderCollapse: 'collapse', width: '100%'}}>
            <thead>
              <tr>
                <Th>Document</Th>
                <Th>A reader in {locale} sees</Th>
                <Th> </Th>
              </tr>
            </thead>
            <tbody>
              {outcomes.map(({base, result}) => (
                <tr key={base._id} style={{borderTop: '1px solid var(--card-border-color)'}}>
                  <Td>
                    <IntentLink intent="edit" params={{id: base._id, type: base._type}}>
                      <Text size={1}>{typeof base.title === 'string' ? base.title : base._id}</Text>
                    </IntentLink>
                  </Td>
                  <Td>
                    {result.kind === 'own' ? (
                      <Badge tone="positive">{result.locale} translation</Badge>
                    ) : result.kind === 'fallback' ? (
                      <Badge tone="caution">From fallback · {result.locale}</Badge>
                    ) : (
                      <Badge>Source · {SOURCE_LOCALE}</Badge>
                    )}
                  </Td>
                  <Td>
                    {result.kind !== 'own' && index.drafts.has(`${base._id}::${locale}`) && (
                      <Text size={1} muted>
                        A {locale} draft exists, not published yet
                      </Text>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </Stack>
    </Box>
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
