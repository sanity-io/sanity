// Locale coverage, computed once for every surface: the Coverage view (L-T1) and the Locale row of the perspective
// menu (Neelix's cube). Adopted for the overnight build (11 Dec), review in the morning.
//
// Rules:
//  - Scope (S1, scope.ts): coverage = covered ÷ in scope. Out-of-scope documents are counted apart, never as gaps.
//  - L5 (DIMENSION-TYPES-SPEC): a document is covered in a locale when a version's set is that locale alone, or that
//    locale and a market. A locale that exists only inside an audience or test set is NOT coverage: it is
//    reported as "only in a set", because a reader without that audience gets the fallback.
//  - L5c (spec v0.5, fuse): a version held in a Campaign or Recurring campaign release (metadata.releaseKind) is NOT
//    coverage either: the campaign steps back after its window. Bundle and Launch releases count as In release.
//  - Sets are read through versionDefinitions (shell/versions.ts), so carriers count once per locale.
//  - L3: under a plan limit the oldest locales are kept; the rest are locked.
import {useEffect, useMemo, useState} from 'react'
import {useClient} from 'sanity'

import {type StoredDefinition, versionDefinitions, type VersionSystem} from '../shell/versions'
import {fallbackChain, type LocalizationPlan, localeLimit, SOURCE_LOCALE} from './plan'
import {LOCALE_SCOPE, type LocaleScope, scopeOf} from './scope'

/** Everything coverage needs, in one raw-perspective read. Test fixtures ("ZZ …") stay out. */
export const COVERAGE_DATA_GROQ = `{
  "definitions": *[_type == "system.variant"] | order(_createdAt asc){_id, _createdAt, conditions, metadata},
  "documents": *[!(_id in path("versions.**")) && !(_type match "system.*") && !(_type match "sanity.*")
    && !(coalesce(title, name, "") match "ZZ*")]{_id, _type, "title": coalesce(title, name, _id), language},
  "versions": *[_id in path("versions.**") && defined(_system.group)]{
    _id, "group": _system.group._ref, "system": _system{variant, variants}, "bundle": _system.bundleId
  },
  "releases": *[_id in path("_.releases.*")]{_id, "kind": metadata.releaseKind, "title": metadata.title}
}`

/** Release kinds that step back after their window (spec v0.5 L5c): what they hold is never locale coverage. */
const STEP_BACK_KINDS = new Set(['campaign', 'recurring'])

export interface CoverageDefinition extends StoredDefinition {
  _createdAt?: string
  metadata?: {type?: string; title?: string}
}
export interface CoverageDocument {
  _id: string
  _type: string
  title: unknown
  language?: unknown
}
export interface CoverageVersion {
  _id: string
  group: string
  system?: VersionSystem
  bundle?: string | null
}
export interface CoverageRelease {
  _id: string
  kind?: string | null
  title?: string | null
}
export interface CoverageData {
  definitions: CoverageDefinition[]
  documents: CoverageDocument[]
  versions: CoverageVersion[]
  /** Optional: data without releases reads every release as a bundle (In release), as before the fuse. */
  releases?: CoverageRelease[]
}

export type CellState = 'published' | 'draft' | 'release'
const RANK: Record<CellState, number> = {published: 0, draft: 1, release: 2}
const stateOf = (bundle: string | null | undefined): CellState =>
  !bundle || bundle === 'published' ? 'published' : bundle === 'drafts' ? 'draft' : 'release'

export interface LocaleCoverage {
  /** The locale definition id (`_.variants.loc-de-de`). */
  id: string
  locale: string
  title: string
  /** In-scope documents with a coverage version (L5) in any state. */
  covered: number
  published: number
  drafts: number
  inRelease: number
  /**
   * In-scope documents whose only version in this locale is inside an audience or test set (L5), or held in a
   * Campaign or Recurring campaign release (L5c).
   */
  onlyInSets: number
  inScope: number
  /** covered ÷ in scope, rounded. 0 when nothing is in scope. */
  percent: number
  /** The first fallback step: another locale, or the source language. */
  fallback: string
  /** Over the plan limit (L3): kept in the dataset, hidden and locked in the tools. */
  locked: boolean
}

export interface OutOfScopeGroup {
  reason: string
  layer: 'type' | 'plugin copy'
  count: number
  types: string[]
  /** Plugin copies only: the languages of the copies (da, nb, sv). */
  languages: string[]
}

export interface CoverageResult {
  locales: LocaleCoverage[]
  /** In-scope documents, sorted by title. */
  documents: CoverageDocument[]
  outOfScope: OutOfScopeGroup[]
  outOfScopeCount: number
  /** The best coverage state of a document in a locale, if any. */
  cell: (documentId: string, localeId: string) => CellState | undefined
  /**
   * Where a document's only version in a locale lives, as phrases after "Only": "for Loyal customers" (L5), "during
   * Winter gifts" (L5c), "for Loyal customers during Winter gifts". Undefined when the locale is covered or missing.
   */
  onlyIn: (documentId: string, localeId: string) => string[] | undefined
  totals: {
    inScope: number
    /** Covered cells ÷ (in scope × shown locales). */
    percent: number
    /** The same covered cells over every counted document, in or out of scope: the number without scope. */
    unscopedPercent: number
  }
}

const pairs = (c: StoredDefinition['conditions']): [string, string][] =>
  !c ? [] : Array.isArray(c) ? c.map((x) => [x.name, x.value]) : Object.entries(c)

/** A definition's dimension: its stored type, else its only condition's name. */
const dimensionOf = (d: CoverageDefinition | undefined): string | undefined => {
  if (!d) return undefined
  // `variant` is core's default type for a definition created without one (no types configured): read it as untyped.
  if (d.metadata?.type && d.metadata.type !== 'variant') return d.metadata.type
  const p = pairs(d.conditions)
  return p.length === 1 ? p[0][0] : undefined
}

const baseId = (id: string) => id.replace(/^drafts\./, '')

export function computeCoverage(
  data: CoverageData,
  plan: LocalizationPlan,
  scope: LocaleScope = LOCALE_SCOPE,
): CoverageResult {
  const byId = new Map(data.definitions.map((d) => [d._id, d]))
  // Locale definitions, oldest first (L3 keeps the oldest under a limit).
  const localeDefs = data.definitions.filter(
    (d) => dimensionOf(d) === 'locale' && pairs(d.conditions).length === 1,
  )
  const limit = localeLimit(plan)

  // Documents: a draft-only document counts once, under its published id.
  const docs = new Map<string, CoverageDocument>()
  for (const d of data.documents) {
    const id = baseId(d._id)
    if (!docs.has(id) || !d._id.startsWith('drafts.')) docs.set(id, {...d, _id: id})
  }
  const inScope: CoverageDocument[] = []
  const out = new Map<string, OutOfScopeGroup>()
  for (const d of docs.values()) {
    const verdict = scopeOf(d, scope)
    if (verdict === null) continue
    if (verdict.in) inScope.push(d)
    else {
      const g = out.get(verdict.reason) ?? {
        reason: verdict.reason,
        layer: verdict.layer,
        count: 0,
        types: [],
        languages: [],
      }
      g.count++
      if (!g.types.includes(d._type)) g.types.push(d._type)
      if (verdict.language && !g.languages.includes(verdict.language))
        g.languages.push(verdict.language)
      out.set(verdict.reason, g)
    }
  }
  inScope.sort((a, b) => String(a.title).localeCompare(String(b.title)))
  const countedIds = new Set(
    [...docs.values()].filter((d) => scopeOf(d, scope) !== null).map((d) => d._id),
  )

  // Cells: L5 coverage per document and locale, and "only in a set" when no coverage version exists.
  const cells = new Map<string, CellState>()
  const sets = new Map<string, Set<string>>()
  const stepBack = new Map(
    (data.releases ?? [])
      .filter((r) => r.kind && STEP_BACK_KINDS.has(r.kind))
      .map((r) => [r._id.replace(/^_\.releases\./, ''), r.title ?? r._id] as const),
  )
  for (const v of data.versions) {
    const {ids} = versionDefinitions(v.system, data.definitions)
    const localeIds = ids.filter((id) => dimensionOf(byId.get(id)) === 'locale')
    if (localeIds.length !== 1) continue
    const others = ids.filter((id) => id !== localeIds[0])
    const key = `${v.group}::${localeIds[0]}`
    const campaign = v.bundle ? stepBack.get(v.bundle) : undefined
    const plain = others.every((id) => dimensionOf(byId.get(id)) === 'market')
    if (plain && !campaign) {
      const next = stateOf(v.bundle)
      const prev = cells.get(key)
      if (!prev || RANK[next] < RANK[prev]) cells.set(key, next)
    } else {
      // L5 (a set) and L5c (held in a campaign): not coverage. Say where the only version lives.
      const audience = others
        .filter((id) => dimensionOf(byId.get(id)) !== 'market')
        .map((id) => byId.get(id)?.metadata?.title ?? id.replace(/^_\.variants\./, ''))
        .join(' · ')
      const phrase = [audience && `for ${audience}`, campaign && `during ${campaign}`]
        .filter(Boolean)
        .join(' ')
      const phrases = sets.get(key) ?? new Set<string>()
      phrases.add(phrase)
      sets.set(key, phrases)
    }
  }

  const localeValues = localeDefs.map((d) => pairs(d.conditions)[0][1])
  const locales: LocaleCoverage[] = localeDefs.map((d, i) => {
    const locale = localeValues[i]
    let covered = 0
    let published = 0
    let drafts = 0
    let inRelease = 0
    let onlyInSets = 0
    for (const doc of inScope) {
      const state = cells.get(`${doc._id}::${d._id}`)
      if (state) {
        covered++
        if (state === 'published') published++
        else if (state === 'draft') drafts++
        else inRelease++
      } else if (sets.has(`${doc._id}::${d._id}`)) onlyInSets++
    }
    return {
      id: d._id,
      locale,
      title: d.metadata?.title ?? locale,
      covered,
      published,
      drafts,
      inRelease,
      onlyInSets,
      inScope: inScope.length,
      percent: inScope.length ? Math.round((100 * covered) / inScope.length) : 0,
      fallback: fallbackChain(locale, localeValues.slice(0, i))[0] ?? SOURCE_LOCALE,
      locked: limit !== null && i >= limit,
    }
  })

  const shown = locales.filter((l) => !l.locked)
  const coveredCells = shown.reduce((n, l) => n + l.covered, 0)
  let coveredAll = 0
  for (const l of shown) for (const id of countedIds) if (cells.has(`${id}::${l.id}`)) coveredAll++

  return {
    locales,
    documents: inScope,
    outOfScope: [...out.values()].sort((a, b) => b.count - a.count),
    outOfScopeCount: [...out.values()].reduce((n, g) => n + g.count, 0),
    cell: (documentId, localeId) => cells.get(`${documentId}::${localeId}`),
    onlyIn: (documentId, localeId) => {
      if (cells.has(`${documentId}::${localeId}`)) return undefined
      const s = sets.get(`${documentId}::${localeId}`)
      return s ? [...s] : undefined
    },
    totals: {
      inScope: inScope.length,
      percent:
        inScope.length && shown.length
          ? Math.round((100 * coveredCells) / (inScope.length * shown.length))
          : 0,
      unscopedPercent:
        countedIds.size && shown.length
          ? Math.round((100 * coveredAll) / (countedIds.size * shown.length))
          : 0,
    },
  }
}

/** Reads the workspace dataset (raw) and computes coverage. Shared by the Coverage view and the perspective menu. */
export function useLocaleCoverage(plan: LocalizationPlan): {
  coverage: CoverageResult | null
  error: string | null
} {
  const client = useClient({apiVersion: '2025-02-19'})
  const [data, setData] = useState<CoverageData | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    let cancelled = false
    client
      .withConfig({perspective: 'raw', useCdn: false})
      .fetch<CoverageData>(COVERAGE_DATA_GROQ)
      .then((d) => {
        if (!cancelled) setData(d)
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : String(err))
      })
    return () => {
      cancelled = true
    }
  }, [client])
  const coverage = useMemo(() => (data ? computeCoverage(data, plan) : null), [data, plan])
  return {coverage, error}
}

/** One row of the perspective menu's Locale list (DIMENSION-TYPES-SPEC, "Perspective menu value" for `locale`). */
export interface LocaleMenuRow {
  id: string
  locale: string
  title: string
  /** "9 of 14 · 64%": coverage by L5 over the in-scope documents. */
  detail: string
  percent: number
  /** "falls back to de-DE", or "falls back to the source (en-US)". */
  fallback: string
  locked: boolean
  /** Why it is locked, for the row's tooltip. Present only when locked. */
  lockReason?: string
}

export function localeMenuRows(coverage: CoverageResult): LocaleMenuRow[] {
  return coverage.locales.map((l) => ({
    id: l.id,
    locale: l.locale,
    title: l.title,
    detail: `${l.covered} of ${l.inScope} · ${l.percent}%`,
    percent: l.percent,
    fallback:
      l.fallback === SOURCE_LOCALE
        ? `falls back to the source (${SOURCE_LOCALE})`
        : `falls back to ${l.fallback}`,
    locked: l.locked,
    ...(l.locked ? {lockReason: 'Over the plan limit. The Locale add-on removes it.'} : {}),
  }))
}

/**
 * The perspective cube's value details, in the shape Neelix's core seam will take (CubeValueDetails, announced 11 Dec):
 * one line on the right of a Locale row, and a lock with its reason past the plan limit. Kept free of core imports until
 * the seam is exported; the plugin's layout will pass this to CubeValueDetailsProvider.
 */
export type LocaleValueDetails = (
  definitionId: string,
) => {detail?: string; locked?: boolean; reason?: string} | undefined

export function cubeValueDetails(rows: LocaleMenuRow[]): LocaleValueDetails {
  const byId = new Map(rows.map((r) => [r.id, r]))
  return (definitionId) => {
    const row = byId.get(definitionId)
    if (!row) return undefined
    return {
      // The fallback only when L1 names a locale (SPEC, perspective menu row): the source fallback is the default
      // and its text is long enough to push the locale name out of a narrow menu row.
      detail: row.fallback.startsWith('falls back to the source')
        ? row.detail
        : `${row.detail} · ${row.fallback}`,
      ...(row.locked ? {locked: true, reason: row.lockReason} : {}),
    }
  }
}
