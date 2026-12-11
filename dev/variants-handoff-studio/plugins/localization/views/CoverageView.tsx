// L-T1 · Translation coverage, the Localization tool's home. Reads the workspace dataset (raw perspective) through the
// shared coverage module (../coverage.ts), which the perspective menu's Locale row reads too.
// Coverage = covered ÷ in scope (scoped-coverage S1, adopted for the build 11 Dec, review in the morning): a type
// default decides which documents take locales, and out-of-scope documents are counted apart, never as gaps.
// A document counts in a locale when a version is that locale alone or with a market (L5); a locale that exists only
// inside an audience or test set (L5), or held in a campaign release (L5c), shows as "Only for …" / "Only during …"
// and in Needs attention.
// Stage labels: rows and cells are open beta data (OB); scope, the locale limit and the upsell are proposed (new).
import {Badge, Text} from '@sanity/ui'
import {IntentLink} from 'sanity/router'

import {Callout, type Column, DocumentCell, StatTiles, ToolPage, ToolTable} from '../../shell/ui'
import {type CellState, localeMenuRows, useLocaleCoverage} from '../coverage'
import {canSync, localeLimit, planLabel, SOURCE_LOCALE, useLocalizationPlan} from '../plan'
import {LOCALE_SCOPE} from '../scope'
import {UpsellCard} from '../UpsellCard'
import {localizationAttention, NeedsAttention} from './NeedsAttention'
import {LoadState, LocaleTiles} from './parts'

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

const typeList = (types: string[]) =>
  types.length <= 1 ? types.join('') : `${types.slice(0, -1).join(', ')} and ${types.at(-1)}`

export function CoverageView() {
  const {plan} = useLocalizationPlan()
  const {coverage, error} = useLocaleCoverage(plan)
  const limit = localeLimit(plan)

  const title = 'Translation coverage'
  const note =
    "L-T1 · 21 May · live data from this workspace's dataset · scope by type (S1, proposed)"
  if (error || !coverage) return <LoadState title={title} note={note} error={error} />

  const all = coverage.locales
  const shown = all.filter((l) => !l.locked).toSorted((a, b) => a.locale.localeCompare(b.locale))
  const over = all.filter((l) => l.locked)
  const rows = localeMenuRows(coverage)
  const fallbackOf = (id: string) => rows.find((r) => r.id === id)?.fallback
  const {inScope, percent, unscopedPercent} = coverage.totals
  const missing = shown.reduce((n, l) => n + (l.inScope - l.covered), 0)

  const attention = localizationAttention({
    locales: shown.map((l) => l.locale),
    overLimit: over.map((l) => l.locale),
    documents: inScope,
    translated: new Map(shown.map((l) => [l.locale, l.covered])),
    draftsOnly: new Map(shown.map((l) => [l.locale, l.drafts])),
    onlyInSets: new Map(shown.map((l) => [l.locale, l.onlyInSets])),
  })

  const columns: Column[] = [
    {key: 'document', title: `Document · source ${SOURCE_LOCALE}`},
    ...shown.map((l) => ({key: l.id, title: l.locale, width: 128})),
  ]

  return (
    <ToolPage
      title={title}
      subtitle={`${planLabel(plan)} · ${
        limit === null ? `${all.length} locales, no limit` : `${all.length} of ${limit} locales`
      } · ${inScope} documents in scope · ${missing} missing`}
      note={note}
    >
      {over.length > 0 && (
        <Callout
          title="Over the locale limit"
          badge={<Badge tone="caution">{over.length} hidden</Badge>}
        >
          This project has {all.length} locales, {over.length} over the {limit}-locale limit.
          Editors can still read {over.length === 1 ? 'it' : 'them'}, but the tool shows the first{' '}
          {limit}.
        </Callout>
      )}
      {limit !== null && <UpsellCard />}

      <StatTiles
        tiles={[
          {
            value: `${percent}%`,
            label: 'Coverage, in scope',
            detail: `Covered ÷ ${inScope} documents in scope, across ${shown.length} locales`,
          },
          {
            value: `${unscopedPercent}%`,
            label: 'If every document counted',
            detail: 'The same translations over all content: the number without scope',
          },
          {
            value: inScope,
            label: 'In scope',
            detail: `Types that take locales: ${typeList(LOCALE_SCOPE.types)}`,
          },
          {
            value: coverage.outOfScopeCount,
            label: 'Out of scope',
            detail: 'Never counted as missing. See why below',
          },
        ]}
      />

      <LocaleTiles
        tiles={shown.map((l) => ({
          locale: l.locale,
          published: l.published,
          drafts: l.drafts,
          inRelease: l.inRelease,
          documents: l.inScope,
          fallback: fallbackOf(l.id),
        }))}
      />

      <NeedsAttention items={attention} sync={canSync(plan)} />

      <ToolTable
        title="Documents in scope"
        count={inScope}
        columns={columns}
        rows={coverage.documents}
        rowKey={(doc) => doc._id}
        renderCell={(doc, column) => {
          if (column.key === 'document') {
            return (
              <DocumentCell
                title={
                  <IntentLink intent="edit" params={{id: doc._id, type: doc._type}}>
                    {typeof doc.title === 'string' ? doc.title : doc._id}
                  </IntentLink>
                }
                subtitle={doc._type}
              />
            )
          }
          const state = coverage.cell(doc._id, column.key)
          if (state) return <Badge tone={CELL_TONE[state]}>{CELL_WORDS[state]}</Badge>
          const sets = coverage.onlyIn(doc._id, column.key)
          return (
            <Text size={1} muted>
              {sets ? `Only ${sets.join(', ')}` : 'Missing'}
            </Text>
          )
        }}
        empty="No document is in scope for locales."
      />

      <ToolTable
        title="Out of scope"
        count={coverage.outOfScopeCount}
        columns={[
          {key: 'why', title: 'Why it is out'},
          {key: 'types', title: 'Type', width: 180},
          {key: 'count', title: 'Documents', width: 110, align: 'end'},
        ]}
        rows={coverage.outOfScope}
        rowKey={(g) => g.reason}
        renderCell={(g, column) => (
          <Text size={1} muted={column.key !== 'why'}>
            {column.key === 'why'
              ? g.languages.length
                ? `${g.reason} Languages: ${g.languages.toSorted().join(', ')}.`
                : g.reason
              : column.key === 'types'
                ? g.types.join(', ')
                : g.count}
          </Text>
        )}
        footer="Set by type (S1). A rule per locale (German only where the market is Germany) and waivers with a reason come later; they narrow this, never widen it."
        empty="Every document is in scope."
      />
    </ToolPage>
  )
}
