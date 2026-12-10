// L-T7 · Move off the plugins (Localization › Set up), the L10 board. Step 1 scans what today's plugins left in
// the dataset; step 2 proposes how each plugin language maps onto a locale. Dry run and Migrate are the plugin
// migration path milestone (scripts, 24 Feb) and are shown as planned. Field-level projects are not forced to move.
// Stage labels: scan counts are real dataset reads (today); the language map and steps 3–4 are proposed (new).
import {Badge, Box, Card, Flex, Heading, Spinner, Stack, Text} from '@sanity/ui'
import {type ReactNode, useEffect, useState} from 'react'
import {useClient} from 'sanity'

import {
  canSync,
  LOCALE_DEFINITIONS_GROQ,
  localeLimit,
  SOURCE_LOCALE,
  useLocalizationPlan,
} from '../plan'
import {UpsellCard} from '../UpsellCard'
import {mapLanguages, type MetadataDoc, type PluginScan, scanPlugins} from './scanPlugins'

const METADATA_GROQ = `*[_type == "translation.metadata"]{_id, translations}`
// Published documents only; system documents and the metadata itself are read separately. Capped for the prototype.
const DOCUMENTS_GROQ = `*[!(_id in path("_.**")) && !(_id in path("drafts.**")) && !(_id in path("versions.**"))
  && _type != "translation.metadata" && _type != "system.variant"][0...3000]`

export function MigrateView() {
  const {plan} = useLocalizationPlan()
  const client = useClient({apiVersion: '2025-02-19'})
  const [data, setData] = useState<{scan: PluginScan; locales: string[]} | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const raw = client.withConfig({perspective: 'raw', useCdn: false})
    let cancelled = false
    Promise.all([
      raw.fetch<MetadataDoc[]>(METADATA_GROQ),
      raw.fetch<Record<string, unknown>[]>(DOCUMENTS_GROQ),
      raw.fetch<{locale: string}[]>(LOCALE_DEFINITIONS_GROQ),
    ])
      .then(([metadata, documents, locales]) => {
        if (!cancelled) {
          setData({scan: scanPlugins({metadata, documents}), locales: locales.map((l) => l.locale)})
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : String(err))
      })
    return () => {
      cancelled = true
    }
  }, [client])

  if (error) {
    return (
      <Box padding={5}>
        <Card padding={3} tone="critical" radius={2}>
          <Text size={1}>Could not scan the plugins: {error}</Text>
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

  const {scan, locales} = data
  const languages = [...scan.languages.keys()].toSorted()
  const map = mapLanguages(languages, locales, SOURCE_LOCALE)
  const needNew = map.filter((m) => m.locale === null)
  const limit = localeLimit(plan)
  const after = locales.length + needNew.length
  const overAfter = limit !== null && after > limit

  return (
    <Box padding={5} style={{maxWidth: 1080}}>
      <Stack gap={5}>
        <Stack gap={3}>
          <Flex gap={2} align="center">
            <Badge>L-T7</Badge>
            <Badge tone="primary">21 May</Badge>
          </Flex>
          <Heading as="h2" size={3}>
            Move off the plugins
          </Heading>
          <Text size={1} muted>
            Bring documents from @sanity/document-internationalization and
            sanity-plugin-internationalized-array into locales. Nothing moves until you run the
            migration.
          </Text>
        </Stack>

        <Steps />

        <Stack gap={3}>
          <Text size={1} weight="semibold">
            1 · Scan
          </Text>
          <Box
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 12,
            }}
          >
            <Tile label="Translation links" value={scan.metadataDocs} note="metadata documents" />
            <Tile label="Linked documents" value={scan.linkedDocuments} note="one per language" />
            <Tile
              label="Field-level arrays"
              value={scan.arrayFields.v4 + scan.arrayFields.v5}
              note={`in ${scan.arrayDocuments} documents · v5 ${scan.arrayFields.v5}, v4 ${scan.arrayFields.v4}`}
            />
            <Tile label="Languages" value={languages.length} note={languages.join(', ')} />
          </Box>
          {scan.doubleLinked.length > 0 && (
            <Card padding={3} radius={2} border tone="caution">
              <Text size={1}>
                {scan.doubleLinked.length}{' '}
                {scan.doubleLinked.length === 1 ? 'document is' : 'documents are'} linked from more
                than one translation link ({scan.doubleLinked.join(', ')}). The migration keeps one
                link per document and lists the rest for you to check.
              </Text>
            </Card>
          )}
          {scan.danglingLinks > 0 && (
            <Card padding={3} radius={2} border tone="caution">
              <Text size={1}>
                {scan.danglingLinks} translation links point at documents that no longer exist. They
                are skipped.
              </Text>
            </Card>
          )}
          {scan.arrayFields.v4 > 0 && (
            <Card padding={3} radius={2} border tone="transparent">
              <Text size={1} muted>
                {scan.arrayFields.v4} field-level{' '}
                {scan.arrayFields.v4 === 1 ? 'array is' : 'arrays are'} still in the plugin's v4
                format. The migration reads both formats, so there is no need to run the plugin's
                own migration first.
              </Text>
            </Card>
          )}
        </Stack>

        <Stack gap={3}>
          <Text size={1} weight="semibold">
            2 · Map languages to locales
          </Text>
          <Card border radius={2} overflow="auto">
            <table style={{borderCollapse: 'collapse', width: '100%'}}>
              <thead>
                <tr>
                  <Th>Plugin language</Th>
                  <Th>Used by</Th>
                  <Th>Becomes</Th>
                </tr>
              </thead>
              <tbody>
                {map.map((m) => (
                  <tr key={m.language} style={{borderTop: '1px solid var(--card-border-color)'}}>
                    <Td>
                      <Text size={1} weight="medium">
                        {m.language}
                      </Text>
                    </Td>
                    <Td>
                      <Text size={1}>{scan.languages.get(m.language) ?? 0}</Text>
                    </Td>
                    <Td>
                      {m.source ? (
                        <Badge>Source · {m.locale}</Badge>
                      ) : m.locale ? (
                        <Badge tone="positive">{m.locale}</Badge>
                      ) : (
                        <Badge tone="caution">Needs a new locale</Badge>
                      )}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          {needNew.length > 0 && (
            <Text size={1} muted>
              {needNew.map((m) => m.language).join(', ')} {needNew.length === 1 ? 'has' : 'have'} no
              locale yet. Add {needNew.length === 1 ? 'it' : 'them'} in Locales, with a region if it
              matters, before the dry run. After that the project has {after} locales.
            </Text>
          )}
          {overAfter && <UpsellCard />}
        </Stack>

        <Text size={1} muted>
          Projects on the field-level plugin are not forced to move: their arrays keep working.{' '}
          {canSync(plan)
            ? 'Moving them brings sync between languages (21 May).'
            : 'Moving them gives each language its own document. Sync between languages is on Enterprise.'}
        </Text>
      </Stack>
    </Box>
  )
}

function Steps() {
  const steps: {title: string; state: 'done' | 'here' | 'planned'}[] = [
    {title: 'Scan', state: 'done'},
    {title: 'Map languages', state: 'here'},
    {title: 'Dry run', state: 'planned'},
    {title: 'Migrate', state: 'planned'},
  ]
  return (
    <Flex gap={2} align="center" wrap="wrap">
      {steps.map((step, i) => (
        <Flex key={step.title} gap={2} align="center">
          <Badge
            tone={
              step.state === 'done' ? 'positive' : step.state === 'here' ? 'primary' : 'default'
            }
          >
            {i + 1} · {step.title}
          </Badge>
          {step.state === 'planned' && (
            <Text size={1} muted>
              scripts, 24 Feb
            </Text>
          )}
        </Flex>
      ))}
    </Flex>
  )
}

function Tile({label, value, note}: {label: string; value: number; note: string}) {
  return (
    <Card padding={3} radius={2} border>
      <Stack gap={2}>
        <Text size={1} muted>
          {label}
        </Text>
        <Text size={3} weight="semibold">
          {value}
        </Text>
        <Text size={1} muted>
          {note}
        </Text>
      </Stack>
    </Card>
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
