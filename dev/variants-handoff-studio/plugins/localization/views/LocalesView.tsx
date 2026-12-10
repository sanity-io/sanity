// L-T2 · Locales and fallbacks (Localization › Set up). Lists the project's locales oldest first, the order the limit
// keeps them in, with how many documents each has. Under a limit, the locales past it are marked and "Add a locale"
// opens the upsell. Stage labels: locales and counts are open beta data (OB); the source locale, fallback chains,
// the limit and the locale vs market rules are proposed (new). Fallback editing is L6, at risk (Content Lake).
import {AddIcon} from '@sanity/icons/Add'
import {Badge, Box, Button, Card, Flex, Heading, Spinner, Stack, Text} from '@sanity/ui'
import {type ReactNode, useEffect, useState} from 'react'
import {useClient} from 'sanity'

import {LOCALE_DEFINITIONS_GROQ, localeLimit, planLabel, useLocalizationPlan} from '../plan'
import {UpsellCard} from '../UpsellCard'
import {AddLocaleForm} from './AddLocaleForm'

/** The base document's language. Not stored anywhere yet: proposed as a project setting (new). */
const SOURCE_LOCALE = 'en-US'

const LOCALES_GROQ = `*[_type == "system.variant" && count(conditions) == 1 && conditions[0].name == "locale"]{
  _id, "documents": count(*[_system.variant._ref == ^._id])
}`

interface LocaleDef {
  _id: string
  _createdAt?: string
  locale: string
  title?: string
}

/**
 * Proposed default chain (new): an earlier locale in the same language, then the source. So de-AT falls back to
 * de-DE when de-DE was added first, and en-GB falls straight back to the source. Read only until L6.
 */
function fallbackChain(locale: string, earlier: string[]): string[] {
  const [language] = locale.split('-')
  const sibling = earlier.find(
    (other) => other.split('-')[0] === language && other !== SOURCE_LOCALE,
  )
  return sibling ? [sibling, SOURCE_LOCALE] : [SOURCE_LOCALE]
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

  if (error) {
    return (
      <Box padding={5}>
        <Card padding={3} tone="critical" radius={2}>
          <Text size={1}>Could not read locales: {error}</Text>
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

  const limit = localeLimit(plan)
  const atLimit = limit !== null && data.locales.length >= limit

  return (
    <Box padding={5} style={{maxWidth: 960}}>
      <Stack gap={5}>
        <Stack gap={3}>
          <Flex gap={2} align="center">
            <Badge>L-T2</Badge>
            <Badge tone="primary">21 May</Badge>
          </Flex>
          <Flex align="center" gap={3}>
            <Box flex={1}>
              <Heading as="h2" size={3}>
                Locales and fallbacks
              </Heading>
            </Box>
            <Button
              icon={AddIcon}
              text="Add a locale"
              mode="ghost"
              onClick={() => setAsking((open) => !open)}
            />
          </Flex>
          <Text size={1} muted>
            {planLabel(plan)} ·{' '}
            {limit === null
              ? `${data.locales.length} locales, no limit`
              : `${data.locales.length} of ${limit} locales`}
          </Text>
        </Stack>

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

        <Card border radius={2} overflow="auto">
          <table style={{borderCollapse: 'collapse', width: '100%'}}>
            <thead>
              <tr>
                <Th>Locale</Th>
                <Th>Falls back to</Th>
                <Th>Documents</Th>
                <Th>Added</Th>
                <Th> </Th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <Td>
                  <Flex gap={2} align="center">
                    <Text size={1} weight="medium">
                      {SOURCE_LOCALE}
                    </Text>
                    <Badge>Source</Badge>
                    <Badge>new</Badge>
                  </Flex>
                </Td>
                <Td>
                  <Text size={1} muted>
                    —
                  </Text>
                </Td>
                <Td>
                  <Text size={1} muted>
                    Base documents
                  </Text>
                </Td>
                <Td> </Td>
                <Td> </Td>
              </tr>
              {data.locales.map((l, index) => {
                const over = limit !== null && index >= limit
                return (
                  <tr key={l._id} style={{borderTop: '1px solid var(--card-border-color)'}}>
                    <Td>
                      <Text size={1} weight="medium">
                        {l.locale}
                      </Text>
                    </Td>
                    <Td>
                      <Text size={1}>
                        {fallbackChain(
                          l.locale,
                          data.locales.slice(0, index).map((e) => e.locale),
                        ).join(' → ')}
                      </Text>
                    </Td>
                    <Td>
                      <Text size={1}>{data.counts.get(l._id) ?? 0}</Text>
                    </Td>
                    <Td>
                      <Text size={1} muted>
                        {l._createdAt ? dateFormat.format(new Date(l._createdAt)) : ''}
                      </Text>
                    </Td>
                    <Td>{over && <Badge tone="caution">Over the {limit}-locale limit</Badge>}</Td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Card>

        <Card padding={4} radius={2} border tone="transparent">
          <Stack gap={3}>
            <Flex gap={2} align="center">
              <Text size={1} weight="semibold">
                Locale or market?
              </Text>
              <Badge>new · proposal (L5)</Badge>
            </Flex>
            <Text size={1} muted>
              A locale is a language and region for readers: translate the words. A market is a
              place with its own offer, price or policy: that is Personalization. A locale variant
              cannot change a field the base locks for every language, such as a price.
            </Text>
          </Stack>
        </Card>

        <Text size={1} muted>
          Fallback chains are read only. Editing them (L6) needs fallback chains in Content Lake,
          which has no plan yet.
        </Text>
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
