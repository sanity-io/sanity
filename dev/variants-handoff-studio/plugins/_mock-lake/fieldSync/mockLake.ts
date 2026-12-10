// Copied verbatim from origin/design-studio/cv-t5.2-field-sync b7ff6eceb8 (dev/studio-design/projects/field-level/mockLake.ts).
// Shared mock contract for the tooling branch: owned jointly by the Localisation, Personalisation and Content Releases agents.

// The mock Content Lake for field-level sync: it keeps the `_system` sync data of contract.ts in this
// browser (localStorage), because the real fields do not exist yet and the design studio's datasets
// are read only. Swap this module for the real actions when Content Lake ships them; the callers only
// use the functions below.
//
// Faked here, and how:
//  - The sync map. A variant seen for the first time gets every field that already differs from its
//    base as unsynced (by "migration"): the rule we propose for variants made before field-level.
//  - "Editing unsyncs". The form calls `recordWrite` when a variant's value stops matching the base,
//    which is what the Content Lake will do on the write itself.
//  - "Base changed". Without a base publish in a read-only dataset, `pretendBaseChanged` moves the
//    recorded base value so the state shows. The UI labels it as a prototype control.

import {
  type BaseSyncData,
  type FieldPolicy,
  type Propagation,
  isSyncError,
  itemPath,
  onVariantWrite,
  ruleFor,
  type SyncError,
  type SyncPath,
  type UnsyncedField,
  type VariantSyncData,
} from './contract'

const KEY = 'studio-design:field-level:v1'

interface Store {
  bases: Record<string, BaseSyncData>
  variants: Record<string, VariantSyncData>
  /**
   * Mock only: the base's values at the last sync. The prototype infers "editing unsyncs" from the
   * value, and under When I sync a synced field can differ from the base just because the base
   * moved; only a value that differs from this snapshot too is an edit. The Content Lake sees the
   * write itself and needs none of this.
   */
  snapshots?: Record<string, Record<string, unknown>>
}

const empty = (): Store => ({bases: {}, variants: {}, snapshots: {}})

/** The base's value at the last sync, for the edit guess; undefined when none was kept. */
export function syncedBaseValue(baseId: string, path: SyncPath): {value: unknown} | undefined {
  const snap = store.snapshots?.[baseId]
  return snap ? {value: snap[path]} : undefined
}

/** Storage is injectable so the tests run in Node. */
export interface Storage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

const memory = (): Storage => {
  const map = new Map<string, string>()
  return {getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v)}
}

let storage: Storage = typeof localStorage === 'undefined' ? memory() : localStorage
let store: Store = load()
const listeners = new Set<() => void>()
let version = 0

function load(): Store {
  try {
    return {...empty(), ...JSON.parse(storage.getItem(KEY) ?? '{}')}
  } catch {
    return empty()
  }
}

function save() {
  storage.setItem(KEY, JSON.stringify(store))
  version++
  listeners.forEach((l) => l())
}

export function setStorage(next: Storage) {
  storage = next
  store = load()
}

export const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}
/** Changes on every write: a snapshot key for useSyncExternalStore. */
export const getVersion = () => version

export function baseData(baseId: string): BaseSyncData {
  return store.bases[baseId] ?? {variants: [], policy: []}
}

export function variantData(variantId: string): VariantSyncData | undefined {
  return store.variants[variantId]
}

export function unsyncedOf(variantId: string, path: SyncPath): UnsyncedField | undefined {
  return store.variants[variantId]?.unsynced.find((u) => u.path === path)
}

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

/**
 * Registers a variant the first time it is seen, with the migration rule: every field that differs
 * from the base starts unsynced. Returns true when it wrote.
 */
export function ensureVariant(args: {
  baseId: string
  baseRev: string
  variantId: string
  dimensions: Record<string, string>
  paths: SyncPath[]
  base: Record<string, unknown>
  variant: Record<string, unknown>
  now?: string
}): boolean {
  if (store.variants[args.variantId]) return false
  const now = args.now ?? new Date().toISOString()
  const unsynced = args.paths
    .filter((p) => !same(args.base[p], args.variant[p]))
    .map((path) => ({
      path,
      baseRev: args.baseRev,
      baseValue: args.base[path],
      at: now,
      by: {kind: 'api' as const, id: 'migration'},
    }))
  const base = baseData(args.baseId)
  store.bases[args.baseId] = {
    ...base,
    variants: [...new Set([...base.variants, args.variantId])],
  }
  store.variants[args.variantId] = {base: {id: args.baseId}, dimensions: args.dimensions, unsynced}
  save()
  return true
}

/** A write reached a variant field (Studio sends `unsync`). Returns the error, or null. */
export function recordWrite(args: {
  variantId: string
  path: SyncPath
  baseRev: string
  baseValue: unknown
  baseCurrent?: unknown
  userId: string
  mode?: 'unsync' | 'reject'
}): SyncError | null {
  const variant = store.variants[args.variantId]
  if (!variant) return {code: 'notAVariant', id: args.variantId}
  const result = onVariantWrite({
    path: args.path,
    rule: ruleFor(baseData(variant.base.id).policy, args.path, variant.dimensions, args.variantId),
    alreadyUnsynced: variant.unsynced.some((u) => u.path === args.path),
    mode: args.mode ?? 'unsync',
    baseId: variant.base.id,
    baseRev: args.baseRev,
    baseValue: args.baseValue,
    ...('baseCurrent' in args ? {baseCurrent: args.baseCurrent} : {}),
    by: {kind: 'user', id: args.userId},
    now: new Date().toISOString(),
  })
  if (isSyncError(result)) return result
  if (result) {
    variant.unsynced = [...variant.unsynced, result]
    save()
  }
  return null
}

const resyncedAt = new Map<string, number>()
/** When a field was last re-synced in this tab, for the passing Re-synced state. */
export const resyncedAtOf = (variantId: string, path: SyncPath) =>
  resyncedAt.get(`${variantId}|${path}`)

/** `sanity.action.variant.field.resync`: the caller copies the value; this follows the base again. */
export function resync(variantId: string, paths: SyncPath[]) {
  const variant = store.variants[variantId]
  if (!variant) return
  variant.unsynced = variant.unsynced.filter((u) => !paths.includes(u.path))
  for (const p of paths) resyncedAt.set(`${variantId}|${p}`, Date.now())
  save()
}

/** `sanity.action.variant.field.unsync`: keep the value, stop following the base. */
export function unsync(
  variantId: string,
  path: SyncPath,
  baseRev: string,
  baseValue: unknown,
  userId: string,
) {
  recordWrite({variantId, path, baseRev, baseValue, userId})
}

/** `sanity.action.variant.field.setPolicy`. Rule `sync` with a scope clears that scope's rule. */
export function setPolicy(baseId: string, policy: FieldPolicy) {
  const base = baseData(baseId)
  const sameSlot = (p: FieldPolicy) =>
    p.path === policy.path && JSON.stringify(p.scope) === JSON.stringify(policy.scope)
  const rest = base.policy.filter((p) => !sameSlot(p))
  store.bases[baseId] = {...base, policy: policy.rule === 'sync' ? rest : [...rest, policy]}
  save()
}

/** Keep the variant's own value and accept the base's new one as seen: "Base changed" goes back to "Changed". */
export function acknowledgeBase(
  variantId: string,
  path: SyncPath,
  baseRev: string,
  baseValue: unknown,
) {
  const entry = store.variants[variantId]?.unsynced.find((u) => u.path === path)
  if (!entry) return
  entry.baseRev = baseRev
  entry.baseValue = baseValue
  delete entry.pendingBase
  save()
}

/** "Show only changes" in a variant: one switch for the whole form, kept in this browser tab. */
let onlyChanges = false
export const getOnlyChanges = () => onlyChanges
export function setOnlyChanges(next: boolean) {
  onlyChanges = next
  version++
  listeners.forEach((l) => l())
}

/** Prototype only: make an unsynced field read as "Base changed". */
export function pretendBaseChanged(variantId: string, path: SyncPath) {
  const entry = store.variants[variantId]?.unsynced.find((u) => u.path === path)
  if (!entry) return
  entry.baseValue = {__prototype: 'the base value before its last publish'}
  save()
}

/**
 * Prototype only: give a seeded scenario its sync data, once per base. The rules go on the base;
 * each variant is registered with the migration rule, then fields named in `baseBefore` get the
 * base value they were unsynced against, so they read as "Base changed".
 */
export function seedScenario(args: {
  baseId: string
  baseRev: string
  policy: FieldPolicy[]
  base: Record<string, unknown>
  /** The base's draft, for conflicts: the change that was on its way. */
  baseDraft?: Record<string, unknown> | null
  paths: SyncPath[]
  variants: {
    id: string
    dimensions: Record<string, string>
    doc: Record<string, unknown>
    baseBefore?: Record<string, unknown>
    conflicts?: string[]
  }[]
}) {
  if (!store.bases[args.baseId]?.policy.length) {
    store.bases[args.baseId] = {...baseData(args.baseId), policy: args.policy}
  }
  if (!store.bases[args.baseId].syncedRev)
    store.bases[args.baseId] = {...store.bases[args.baseId], syncedRev: args.baseRev}
  if (!store.snapshots?.[args.baseId])
    store.snapshots = {...store.snapshots, [args.baseId]: args.base}
  for (const v of args.variants) {
    const added = ensureVariant({
      baseId: args.baseId,
      baseRev: args.baseRev,
      variantId: v.id,
      dimensions: v.dimensions,
      paths: args.paths,
      base: args.base,
      variant: v.doc,
    })
    if (!added) continue
    for (const [path, before] of Object.entries(v.baseBefore ?? {})) {
      const entry = store.variants[v.id]?.unsynced.find((u) => u.path === path)
      if (entry) entry.baseValue = before
    }
    for (const path of v.conflicts ?? []) {
      const entry = store.variants[v.id]?.unsynced.find((u) => u.path === path)
      if (entry && args.baseDraft) entry.pendingBase = args.baseDraft[path]
    }
  }
  save()
}

/**
 * Variation inside a field: a field recorded as a whole (before item sync, or by migration) becomes
 * one record per item that differs from the base's item with the same `_key`. Items the base does
 * not have need no record: they read as Only here.
 */
export function splitIntoItems(
  variantId: string,
  field: string,
  baseRev: string,
  baseItems: {_key: string}[],
  variantItems: {_key: string}[],
) {
  const variant = store.variants[variantId]
  const whole = variant?.unsynced.find((u) => u.path === field)
  if (!variant || !whole) return
  const baseByKey = new Map(baseItems.map((item) => [item._key, item]))
  const items = variantItems
    .filter((item) => baseByKey.has(item._key) && !same(item, baseByKey.get(item._key)))
    .map((item) => ({
      ...whole,
      path: itemPath(field, item._key),
      baseRev,
      baseValue: baseByKey.get(item._key),
    }))
  variant.unsynced = [...variant.unsynced.filter((u) => u !== whole), ...items]
  save()
}

/** The base owner's choice: base changes reach synced fields on publish, or when someone syncs. */
export function setPropagation(baseId: string, propagation: Propagation) {
  store.bases[baseId] = {...baseData(baseId), propagation}
  save()
}

/** `sanity.action.variant.propagate` ran: the variants hold this base revision's synced values. */
export function markPropagated(baseId: string, rev: string, base?: Record<string, unknown>) {
  store.bases[baseId] = {...baseData(baseId), syncedRev: rev}
  if (base) store.snapshots = {...store.snapshots, [baseId]: base}
  save()
}

/** Prototype only: forget every fake sync record, to start a demo again. */
export function resetMock() {
  store = empty()
  save()
}
