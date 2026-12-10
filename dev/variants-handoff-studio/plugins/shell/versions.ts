// Multi-variant (MV): the definitions a version document carries, read the same way in every tool.
//
// Content Lake allows one variant per version (Kim's test write, 10 Dec: `_dimensions` is not allowed in a ref, and
// `_system.variants` takes at most one entry). So a SET lives in the Lake as one carrier definition whose conditions
// are the set's attributes, with the id `set-` + keyOf(ids). The version references the carrier the normal way, and
// Studio core sees a plain single-variant version. This helper splits a carrier back into its one-attribute
// definitions, so the tools reason about sets while the Lake stores one reference.

interface Ref {
  _ref?: string
}

/** The `_system` part of a version document, as far as variants go. */
export interface VersionSystem {
  variant?: Ref
  variants?: Ref[]
}

/** A variant definition as stored: conditions as a record or as `{name, value}` pairs. */
export interface StoredDefinition {
  _id: string
  conditions?: Record<string, string> | {name: string; value: string}[]
  /** The definition's dimension (variant type). A carrier is stored as type `set`. */
  metadata?: {type?: string}
}

/** The prefix of a carrier definition's id. The rest is the set's opaque key. */
export const SET_PREFIX = 'set-'

const pairs = (c: StoredDefinition['conditions']): [string, string][] =>
  !c ? [] : Array.isArray(c) ? c.map((x) => [x.name, x.value]) : Object.entries(c)

/** The variant type of a stored carrier: a set spans dimensions, so it belongs to none of them. */
export const SET_TYPE = 'set'

/**
 * True for a definition of one dimension. With types stored, a carrier is `metadata.type === 'set'`, and a definition of
 * one dimension may hold several conditions (Tier and Region, V1.6b). Untyped data falls back to "one condition".
 */
export const isSingle = (d: StoredDefinition) =>
  d.metadata?.type ? d.metadata.type !== SET_TYPE : pairs(d.conditions).length === 1

/** The definition a version references: core's array first, then the legacy single reference. */
export const versionRef = (system: VersionSystem | undefined) =>
  system?.variants?.[0]?._ref ?? system?.variant?._ref

export interface VersionDefinitions {
  /** The one-attribute definition ids, sorted. `[]` for a document that is not a variant version. */
  ids: string[]
  /** Conditions of the referenced definition with no one-attribute definition to match (a broken set). */
  missing: {name: string; value: string}[]
}

/**
 * The one-attribute definitions of a version. A single reference to a one-attribute definition is itself. A carrier
 * (or a legacy permutation) is split by matching each condition to the one-attribute definition with the same name
 * and value.
 */
export function versionDefinitions(
  system: VersionSystem | undefined,
  definitions: StoredDefinition[],
): VersionDefinitions {
  const ref = versionRef(system)
  if (!ref) return {ids: [], missing: []}
  const def = definitions.find((d) => d._id === ref)
  if (!def || isSingle(def)) return {ids: [ref], missing: []}
  const singles = definitions.filter(isSingle)
  const ids: string[] = []
  const missing: VersionDefinitions['missing'] = []
  // Split the carrier: each part is the single definition whose conditions are all in the carrier.
  const carrier = new Map(pairs(def.conditions))
  const covered = new Set<string>()
  for (const d of singles) {
    const own = pairs(d.conditions)
    if (own.length && own.every(([n, v]) => carrier.get(n) === v)) {
      ids.push(d._id)
      for (const [n] of own) covered.add(n)
    }
  }
  for (const [name, value] of carrier) if (!covered.has(name)) missing.push({name, value})
  return {ids: [...new Set(ids)].sort(), missing}
}
