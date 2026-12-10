// L-T7 · Move off the plugins (Localization › Set up), the L10 board. Step 1 scans what today's plugins left in
// the dataset; step 2 proposes how each plugin language maps onto a locale. Dry run and Migrate are the plugin
// migration path milestone (scripts, 24 Feb) and are shown as planned. Field-level projects are not forced to move.
// Stage labels: scan counts are real dataset reads (today); the language map and steps 3–4 are proposed (new).
import {Badge, Flex, Stack, Text} from '@sanity/ui'
import {useEffect, useState} from 'react'
import {useClient} from 'sanity'

import {Callout, StatTiles, ToolPage, ToolTable, TwoLine} from '../../shell/ui'
import {
  canSync,
  LOCALE_DEFINITIONS_GROQ,
  localeLimit,
  SOURCE_LOCALE,
  useLocalizationPlan,
} from '../plan'
import {UpsellCard} from '../UpsellCard'
import {LoadState} from './parts'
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

  const title = 'Move off the plugins'
  const note =
    "L-T7 · 21 May · scan reads this workspace's dataset · dry run and migrate are planned (scripts, 24 Feb)"
  if (error || !data) return <LoadState title={title} note={note} error={error} />

  const {scan, locales} = data
  const languages = [...scan.languages.keys()].toSorted()
  const map = mapLanguages(languages, locales, SOURCE_LOCALE)
  const needNew = map.filter((m) => m.locale === null)
  const limit = localeLimit(plan)
  const after = locales.length + needNew.length
  const overAfter = limit !== null && after > limit

  return (
    <ToolPage
      title={title}
      subtitle="Bring documents from @sanity/document-internationalization and sanity-plugin-internationalized-array into locales. Nothing moves until you run the migration."
      note={note}
    >
      <Steps />

      <Stack gap={3}>
        <Text size={1} weight="semibold">
          1 · Scan
        </Text>
        <StatTiles
          tiles={[
            {value: scan.metadataDocs, label: 'Translation links', detail: 'metadata documents'},
            {value: scan.linkedDocuments, label: 'Linked documents', detail: 'one per language'},
            {
              value: scan.arrayFields.v4 + scan.arrayFields.v5,
              label: 'Field-level arrays',
              detail: `in ${scan.arrayDocuments} documents · v5 ${scan.arrayFields.v5}, v4 ${scan.arrayFields.v4}`,
            },
            {value: languages.length, label: 'Languages', detail: languages.join(', ')},
          ]}
        />
        {scan.doubleLinked.length > 0 && (
          <Callout title="Linked twice" badge={<Badge tone="caution">Check</Badge>}>
            {scan.doubleLinked.length}{' '}
            {scan.doubleLinked.length === 1 ? 'document is' : 'documents are'} linked from more than
            one translation link ({scan.doubleLinked.join(', ')}). The migration keeps one link per
            document and lists the rest for you to check.
          </Callout>
        )}
        {scan.danglingLinks > 0 && (
          <Callout title="Broken links" badge={<Badge tone="caution">Skipped</Badge>}>
            {scan.danglingLinks} translation links point at documents that no longer exist. They are
            skipped.
          </Callout>
        )}
        {scan.arrayFields.v4 > 0 && (
          <Callout title="Older array format">
            {scan.arrayFields.v4} field-level{' '}
            {scan.arrayFields.v4 === 1 ? 'array is' : 'arrays are'} still in the plugin's v4 format.
            The migration reads both formats, so there is no need to run the plugin's own migration
            first.
          </Callout>
        )}
      </Stack>

      <Stack gap={3}>
        <Text size={1} weight="semibold">
          2 · Map languages to locales
        </Text>
        <ToolTable
          columns={[
            {key: 'language', title: 'Plugin language'},
            {key: 'used', title: 'Used by', width: 160},
            {key: 'becomes', title: 'Becomes', width: 240},
          ]}
          rows={map}
          rowKey={(m) => m.language}
          renderCell={(m, column) => {
            if (column.key === 'language') return <TwoLine title={m.language} />
            if (column.key === 'used') {
              return <Text size={1}>{scan.languages.get(m.language) ?? 0}</Text>
            }
            return m.source ? (
              <Badge>Source · {m.locale}</Badge>
            ) : m.locale ? (
              <Badge tone="positive">{m.locale}</Badge>
            ) : (
              <Badge tone="caution">Needs a new locale</Badge>
            )
          }}
          footer={
            needNew.length > 0
              ? `${needNew.map((m) => m.language).join(', ')} ${needNew.length === 1 ? 'has' : 'have'} no locale yet. Add ${needNew.length === 1 ? 'it' : 'them'} in Locales, with a region if it matters, before the dry run. After that the project has ${after} locales.`
              : undefined
          }
        />
        {overAfter && <UpsellCard />}
      </Stack>

      <Text size={1} muted>
        Projects on the field-level plugin are not forced to move: their arrays keep working.{' '}
        {canSync(plan)
          ? 'Moving them brings sync between languages (21 May).'
          : 'Moving them gives each language its own document. Sync between languages is on Enterprise.'}
      </Text>
    </ToolPage>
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
