// Copied verbatim from origin/design-studio/cv-t5.2-field-sync b7ff6eceb8 (dev/studio-design/projects/field-level/contract.ts).
// Shared mock contract for the tooling branch: owned jointly by the Localisation, Personalisation and Content Releases agents.

// Field-level variants: the mock API contract (CV-T5.2). Pure types and pure functions, no React and
// no `sanity` import, so the tests and scripts/check.mts can load it in Node.
//
// The model, agreed with Content Lake on 18 Sep 2026 and decided for Q2 2027 on 9 Dec 2026:
//  - Storage stays document level. A variant is a full document; the sync data sits in reserved
//    `_system` fields. The editor never sees documents, only fields.
//  - Hub and spoke: every variant points at one base. No variants of variants.
//  - Every field of a new variant is synced: it follows the base.
//  - Editing a synced field in a variant unsyncs it for that variant. There is no separate step.
//  - Re-sync copies a value from the base or from another variant and syncs the field again.
//  - A lock is set on the base, holds for every variant, and is enforced by the Content Lake.
//  - Nothing flows back from a variant into the base.
//  - The unit of sync is a path: a top-level field by default, an array item by `_key` where the
//    schema opts in ("variation inside a field").
//
// The real API will be Content Lake actions and `_system` fields. This file is the shape Studio
// builds against now; mockLake.ts implements it in the browser with fake data.

/** A path to a field, `title` or `body[_key=="a1"]`. Array items are addressed by `_key`, never by index. */
export type SyncPath = string

/** Where a field's rule comes from: the whole document set, or one dimension (locale, audience). */
export type PolicyScope = {kind: 'all'} | {kind: 'dimension'; dimension: string}

/**
 * A rule the base owner sets on a field.
 *  - `sync`: the default. Variants follow the base until an editor changes the field.
 *  - `lock`: variants must keep the base value. Writes to it are refused.
 *  - `needsValue`: every variant in the scope must give its own value (a translation, say).
 */
export type FieldRule = 'sync' | 'lock' | 'needsValue'

export interface FieldPolicy {
  path: SyncPath
  rule: FieldRule
  scope: PolicyScope
  /** Variants the rule leaves alone: "Lock for new variants only; keep these as they are". */
  except?: string[]
}

// --- What is stored ---------------------------------------------------------------------------

/** On the base document: `_system.sync`. The base holds the map and the policy. */
export interface BaseSyncData {
  /** Every variant of this base, by document id. */
  variants: string[]
  /** The rules, per field and per scope. A field with no rule is `sync`. */
  policy: FieldPolicy[]
  /**
   * How base changes reach synced fields, chosen by the base's owner:
   *  - `onPublish` (the default): automatically, when the base publishes.
   *  - `explicit`: only when someone syncs, from the base (every variant) or in one variant.
   */
  propagation?: Propagation
  /** The base revision last pushed into the variants. */
  syncedRev?: string
}

export type Propagation = 'onPublish' | 'explicit'

export const PROPAGATION_WORDS: Record<Propagation, string> = {
  onPublish: 'On publish',
  explicit: 'When I sync',
}

/** One field a variant no longer follows. */
export interface UnsyncedField {
  path: SyncPath
  /** The base's revision when the field was unsynced: tells "Base changed" apart from "Changed". */
  baseRev: string
  /** The base value at that revision, so Studio can show what changed in the base since. */
  baseValue: unknown
  at: string
  /**
   * Set when the field was unsynced while a base change was still on its way (Syncs on publish):
   * the base value that had not arrived. Both sides changed since the last sync: a conflict.
   */
  pendingBase?: unknown
  /** Who or what unsynced it: an editor's edit, an agent, a re-sync from another variant. */
  by: {kind: 'user' | 'agent' | 'api'; id: string}
}

/** On a variant document: `_system.variantOf`. The variant holds its base and its own exceptions. */
export interface VariantSyncData {
  base: {id: string}
  /** The dimension values that make this variant, e.g. `{locale: 'fr-FR'}`. */
  dimensions: Record<string, string>
  unsynced: UnsyncedField[]
}

// --- What Studio shows ----------------------------------------------------------------------

/**
 * Nine field states: the eight of the 22 Sep first pass (46:173831) plus Needs value from the
 * 23 Sep depth pass (decision D4). The 9 Dec review found three missing from the six of D4.
 * Steady: synced, changed, emptyOnPurpose, locked, needsValue.
 * Passing: syncsOnPublish (first pass: Pending sync), baseChanged, conflict, resynced.
 */
export type FieldState =
  | 'synced'
  | 'changed'
  | 'emptyOnPurpose'
  | 'locked'
  | 'needsValue'
  | 'baseChanged'
  | 'syncsOnPublish'
  | 'conflict'
  | 'resynced'
  | 'behind'

export const FIELD_STATE_WORDS: Record<FieldState, string> = {
  synced: 'Synced',
  changed: 'Changed',
  locked: 'Locked by base',
  needsValue: 'Needs value',
  baseChanged: 'Base changed',
  syncsOnPublish: 'Syncs on publish',
  emptyOnPurpose: 'Empty on purpose',
  conflict: 'Conflict',
  resynced: 'Re-synced',
  behind: 'Base updated',
}

export const FIELD_STATE_HINTS: Record<FieldState, string> = {
  synced: 'Follows the base. Edit it to give this variant its own value.',
  changed: 'This variant has its own value. Changes to the base do not reach it.',
  locked: 'The base owner locked this field. Every variant keeps the base value.',
  needsValue: 'Every variant in this group must give its own value.',
  baseChanged: 'This variant has its own value, and the base has changed since.',
  syncsOnPublish:
    'Follows the base. The base has an unpublished change that reaches this variant when the base publishes.',
  emptyOnPurpose: 'This variant has no value here on purpose, where the base has one.',
  conflict:
    'The base and this variant both changed this field since the last sync. Choose which to keep.',
  resynced: 'Back to following the base.',
  behind:
    'Follows the base, and the base has a newer published value. It arrives when someone syncs.',
}

// --- The actions ------------------------------------------------------------------------------

/**
 * The actions, named the way Content Lake names actions. Every one is idempotent and takes the
 * variant's or the base's published id; the version (draft, release) is the caller's perspective.
 */
export type SyncAction =
  /** Copy a value into a variant field and follow the base again. `from` defaults to the base. */
  | {
      type: 'sanity.action.variant.field.resync'
      variantId: string
      paths: SyncPath[]
      from?: string
    }
  /** Stop following the base without changing the value. Edits do this on their own. */
  | {type: 'sanity.action.variant.field.unsync'; variantId: string; paths: SyncPath[]}
  /** Set, change or clear (rule `sync`) a field's rule on the base. */
  | {type: 'sanity.action.variant.field.setPolicy'; baseId: string; policy: FieldPolicy}
  /** Push the base's values into every synced field of its variants. Runs on base publish. */
  | {type: 'sanity.action.variant.propagate'; baseId: string; paths?: SyncPath[]}

/** How a plain mutation to a variant treats synced fields. Studio sends `unsync`; the API default is `reject`. */
export type SyncedWriteMode = 'unsync' | 'reject'

export type SyncError =
  | {code: 'fieldLocked'; path: SyncPath; baseId: string}
  | {
      code: 'syncedFieldWrite'
      path: SyncPath
      hint: 'send syncedWrite: "unsync" to give the variant its own value'
    }
  | {code: 'notAVariant'; id: string}
  | {code: 'variantOfVariant'; id: string}

/** The read Studio needs for one document set: every variant by every field, in one call. */
export interface FieldMatrix {
  baseId: string
  baseRev: string
  paths: SyncPath[]
  variants: {
    id: string
    title: string
    dimensions: Record<string, string>
    fields: Record<SyncPath, {state: FieldState; value: unknown}>
  }[]
}

// --- The rules, as pure functions -----------------------------------------------------------

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

/** The rule for a path in a variant: a dimension rule beats a rule for all; no rule is `sync`. */
export function ruleFor(
  policy: FieldPolicy[],
  path: SyncPath,
  dimensions: Record<string, string>,
  variantId?: string,
): FieldRule {
  const rules = policy.filter(
    (p) => p.path === path && !(variantId && p.except?.includes(variantId)),
  )
  const scoped = rules.find((p) => p.scope.kind === 'dimension' && p.scope.dimension in dimensions)
  return (scoped ?? rules.find((p) => p.scope.kind === 'all'))?.rule ?? 'sync'
}

export interface StateInput {
  path: SyncPath
  rule: FieldRule
  unsynced: UnsyncedField | undefined
  /** The base's published value. */
  basePublished: unknown
  /** The base's value in the editor's perspective (its draft, when it has one). */
  baseCurrent: unknown
  variantValue: unknown
  /** When the field was last re-synced (ms), for the passing Re-synced state. */
  resyncedAt?: number
  /** The base's propagation. Under `explicit` a synced field can fall behind the base. */
  propagation?: Propagation
  now?: number
}

/** How long Re-synced shows before the field reads as Synced again. */
export const RESYNCED_MS = 8000

const isEmpty = (v: unknown) =>
  v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)

/** One field's state. The order of the checks is the order of priority. */
export function fieldState(input: StateInput): FieldState {
  const {rule, unsynced, basePublished, baseCurrent, variantValue} = input
  if (rule === 'lock') return 'locked'
  if (unsynced) {
    if ('pendingBase' in unsynced) return 'conflict'
    if (isEmpty(variantValue) && !isEmpty(basePublished)) return 'emptyOnPurpose'
    return same(unsynced.baseValue, basePublished) ? 'changed' : 'baseChanged'
  }
  if (rule === 'needsValue') return 'needsValue'
  if (input.propagation === 'explicit' && !same(variantValue, basePublished)) return 'behind'
  if (!same(baseCurrent, basePublished) && same(variantValue, basePublished))
    return 'syncsOnPublish'
  if (input.resyncedAt && (input.now ?? Date.now()) - input.resyncedAt < RESYNCED_MS)
    return 'resynced'
  return 'synced'
}

/**
 * What the Content Lake does with a write to a variant field: the heart of "editing unsyncs".
 * Returns the new unsynced entry, `null` for nothing to record, or the error.
 */
export function onVariantWrite(args: {
  path: SyncPath
  rule: FieldRule
  alreadyUnsynced: boolean
  mode: SyncedWriteMode
  baseId: string
  baseRev: string
  baseValue: unknown
  /** The base's value in its draft, when it differs from the published one: a change on its way. */
  baseCurrent?: unknown
  by: UnsyncedField['by']
  now: string
}): UnsyncedField | null | SyncError {
  if (args.rule === 'lock') return {code: 'fieldLocked', path: args.path, baseId: args.baseId}
  if (args.alreadyUnsynced) return null
  if (args.mode === 'reject') {
    return {
      code: 'syncedFieldWrite',
      path: args.path,
      hint: 'send syncedWrite: "unsync" to give the variant its own value',
    }
  }
  return {
    path: args.path,
    baseRev: args.baseRev,
    baseValue: args.baseValue,
    at: args.now,
    by: args.by,
    ...('baseCurrent' in args && !same(args.baseCurrent, args.baseValue)
      ? {pendingBase: args.baseCurrent}
      : {}),
  }
}

export const isSyncError = (value: unknown): value is SyncError =>
  typeof value === 'object' && value !== null && 'code' in value

// --- Variation inside a field (DS-FLI) ---------------------------------------------------------
//
// For an array whose items carry `_key` (portable text blocks, keyed object lists), the unit of
// sync is the item: `body[_key=="b2"]`. A variant can change one block and keep following the base
// in the others. The field's rule (lock, needs value) still holds for the whole field.

type Keyed = {_key: string} & Record<string, unknown>

/** The path of one item, `body[_key=="b2"]`. */
export const itemPath = (field: string, key: string): SyncPath => `${field}[_key=="${key}"]`

/** `body[_key=="b2"]` back to its field and key; null for a top-level path. */
export function parseItemPath(path: SyncPath): {field: string; key: string} | null {
  const match = /^([^[]+)\[_key=="([^"]+)"\]$/.exec(path)
  return match ? {field: match[1], key: match[2]} : null
}

/** An array of items that all carry a `_key`: the shape that can sync per item. */
export const isKeyedArray = (value: unknown): value is Keyed[] =>
  Array.isArray(value) &&
  value.length > 0 &&
  value.every((item) => typeof item === 'object' && item !== null && typeof item._key === 'string')

/**
 * An item's state: one of the nine field states, or one of two that only items have.
 *  - `onlyHere`: the variant added this item; the base has no item with its key.
 *  - `newInBase`: the base has an item the variant does not, and the variant did not remove it on
 *    purpose. On base publish it arrives in the variant, unless the field needs a value.
 */
export type ItemState = FieldState | 'onlyHere' | 'newInBase'

export const ITEM_STATE_WORDS: Record<ItemState, string> = {
  ...FIELD_STATE_WORDS,
  onlyHere: 'Only here',
  newInBase: 'New in base',
}

export interface ItemRow {
  key: string
  state: ItemState
  /** The variant's item; undefined for `newInBase`. */
  value: unknown
  /** The base's published item with the same key; undefined for `onlyHere`. */
  baseValue: unknown
}

/**
 * Every item of one field in one variant, in the variant's order, then the base items the variant
 * does not have. `unsyncedOf(path)` reads the variant's record for an item path. `legacyWhole` is
 * true when the variant recorded the field as a whole (before item sync, or by migration): then an
 * item that differs from the base counts as Changed against the base's item.
 */
export function itemStates(args: {
  field: string
  rule: FieldRule
  basePublished: unknown
  baseCurrent: unknown
  variantValue: unknown
  unsyncedOf: (path: SyncPath) => UnsyncedField | undefined
  legacyWhole: boolean
  resyncedAtOf?: (path: SyncPath) => number | undefined
  now?: number
}): ItemRow[] {
  const keyed = (v: unknown): Keyed[] => (isKeyedArray(v) ? v : [])
  const base = keyed(args.basePublished)
  const current = keyed(args.baseCurrent)
  const variant = keyed(args.variantValue)
  const baseByKey = new Map(base.map((item) => [item._key, item]))
  const currentByKey = new Map(current.map((item) => [item._key, item]))
  const variantKeys = new Set(variant.map((item) => item._key))

  const rows: ItemRow[] = variant.map((item) => {
    const baseItem = baseByKey.get(item._key)
    if (!baseItem) return {key: item._key, state: 'onlyHere', value: item, baseValue: undefined}
    const path = itemPath(args.field, item._key)
    const recorded = args.unsyncedOf(path)
    const unsynced =
      recorded ??
      (args.legacyWhole && !same(item, baseItem)
        ? {
            path,
            baseRev: '',
            baseValue: baseItem,
            at: '',
            by: {kind: 'api' as const, id: 'migration'},
          }
        : undefined)
    const state = fieldState({
      path,
      // An item is never locked or required on its own: the field's rule decides the field.
      rule: args.rule === 'lock' ? 'lock' : 'sync',
      unsynced,
      basePublished: baseItem,
      baseCurrent: currentByKey.get(item._key) ?? baseItem,
      variantValue: item,
      resyncedAt: args.resyncedAtOf?.(path),
      now: args.now,
    })
    return {key: item._key, state, value: item, baseValue: baseItem}
  })

  for (const baseItem of base) {
    if (variantKeys.has(baseItem._key)) continue
    // Removed on purpose: the variant recorded the item as unsynced and no longer has it.
    const removed = args.unsyncedOf(itemPath(args.field, baseItem._key))
    rows.push({
      key: baseItem._key,
      state: removed ? 'emptyOnPurpose' : 'newInBase',
      value: undefined,
      baseValue: baseItem,
    })
  }
  return rows
}

/** Items with a value of the variant's own. */
export const isOwnItem = (state: ItemState) =>
  state === 'changed' ||
  state === 'baseChanged' ||
  state === 'conflict' ||
  state === 'emptyOnPurpose' ||
  state === 'onlyHere'

// --- Propagation ------------------------------------------------------------------------------

/**
 * What `sanity.action.variant.propagate` writes: for each variant, the base's published value in
 * every field that follows the base, where it differs. Fields with their own value, and fields
 * that need a value of their own, are left alone. A keyed list with item records is merged per
 * item: the base's items in the base's order, the variant's own items kept, its removed ones left
 * out, and items only the variant has placed after the item they followed. So a block added to
 * the base arrives in every variant.
 */
export function propagationPlan(args: {
  paths: SyncPath[]
  base: Record<string, unknown>
  policy: FieldPolicy[]
  variants: {
    id: string
    doc: Record<string, unknown>
    dimensions: Record<string, string>
    unsynced: UnsyncedField[]
  }[]
}): {variantId: string; set: Record<SyncPath, unknown>}[] {
  const plan: {variantId: string; set: Record<SyncPath, unknown>}[] = []
  for (const v of args.variants) {
    const set: Record<SyncPath, unknown> = {}
    const recorded = new Set(v.unsynced.map((u) => u.path))
    for (const path of args.paths) {
      if (recorded.has(path)) continue
      if (ruleFor(args.policy, path, v.dimensions, v.id) === 'needsValue') continue
      const baseValue = args.base[path]
      const itemRecords = v.unsynced.filter((u) => parseItemPath(u.path)?.field === path)
      const next =
        itemRecords.length && isKeyedArray(baseValue) && isKeyedArray(v.doc[path])
          ? mergeItems(
              path,
              baseValue,
              v.doc[path] as Keyed[],
              new Set(itemRecords.map((u) => u.path)),
            )
          : baseValue
      if (!same(next, v.doc[path])) set[path] = next
    }
    if (Object.keys(set).length) plan.push({variantId: v.id, set})
  }
  return plan
}

function mergeItems(
  field: string,
  base: Keyed[],
  variant: Keyed[],
  recorded: Set<SyncPath>,
): Keyed[] {
  const variantByKey = new Map(variant.map((item) => [item._key, item]))
  const baseKeys = new Set(base.map((item) => item._key))
  const out: Keyed[] = []
  for (const item of base) {
    const own = recorded.has(itemPath(field, item._key))
    if (!own) out.push(item)
    else if (variantByKey.has(item._key)) out.push(variantByKey.get(item._key)!)
    // Recorded and gone from the variant: removed on purpose, stays out.
  }
  // Items only the variant has go after the item they followed in the variant.
  variant.forEach((item, i) => {
    if (baseKeys.has(item._key)) return
    const prev = variant[i - 1]?._key
    const at = prev ? out.findIndex((o) => o._key === prev) : -1
    out.splice(at + 1, 0, item)
  })
  return out
}
