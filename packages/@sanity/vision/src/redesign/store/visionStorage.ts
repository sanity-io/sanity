import {uuid} from '@sanity/uuid'
import {dequal} from 'dequal/lite'

import {DEFAULT_API_VERSION} from '../../apiVersions'
import {isPlainObject} from '../../util/isPlainObject'
import {getStorage, VISION_STORAGE_KEY_PREFIX} from '../../util/localStorage'
import {prefixApiVersion} from '../../util/prefixApiVersion'
import {DEFAULT_PARAMS} from '../../util/stringifyParams'
import {validateApiVersion} from '../../util/validateApiVersion'
import {hasSameContent, keepRecentClosedTabs} from './closedTabs'
import {
  type VisionAiSettings,
  type VisionClosedTab,
  type VisionDatasetMode,
  type VisionDrawer,
  type VisionEditorSettings,
  type VisionExportSnippetId,
  type VisionExportSnippetSettings,
  type VisionResponseSettings,
  type VisionHistoryDiffSettings,
  type VisionPanelsState,
  type VisionPersistedState,
  type VisionPerspective,
  type VisionResultView,
  type VisionSavedFunction,
  type VisionSettings,
  type VisionSidebarState,
  type VisionTab,
  type VisionTabInit,
  type VisionTabOptions,
} from './types'

const STATE_VERSION = 1

export {DEFAULT_PARAMS}

/** The Options, Lint and Functions panel starts out collapsed */
const DEFAULT_PANELS: VisionPanelsState = {
  request: false,
  paramsView: 'json',
  resultViewer: 'json',
}

/** Fields that change with every revision, so a diff of them says nothing about the content */
export const DEFAULT_HIDDEN_DIFF_FIELDS = ['_rev', '_updatedAt', '_system.base.rev']

/** Every AI feature stays on until the user switches it off */
const DEFAULT_AI_SETTINGS: VisionAiSettings = {
  enabled: true,
  generateQuery: true,
  editQuery: true,
  fixLint: true,
  generateMutations: true,
  explainQuery: true,
}

const DEFAULT_EDITOR_SETTINGS: VisionEditorSettings = {
  autoFormatOnResize: true,
}

/** The Export query dialog's tabs, in the order they come in until the user reorders them */
export const EXPORT_SNIPPET_IDS: readonly VisionExportSnippetId[] = [
  'client',
  'curl',
  'next-sanity',
  'astro',
  'sveltekit',
  'nuxt',
]

const DEFAULT_EXPORT_SNIPPET_SETTINGS: VisionExportSnippetSettings = {
  order: [...EXPORT_SNIPPET_IDS],
  hidden: [],
}

const DEFAULT_RESPONSE_SETTINGS: VisionResponseSettings = {
  resolveSyncTags: true,
  sourceMapEnabled: false,
  resultSourceMap: true,
}

export interface VisionStorageDefaults {
  datasets: string[]
  /** The workspace's dataset (or the tool's configured default); tabs follow it unless pinned */
  defaultDataset: string
  /** From the tool config, with or without the `v` prefix */
  defaultApiVersion: string
}

const VISION_PERSPECTIVES: readonly VisionPerspective[] = [
  'global',
  'raw',
  'published',
  'drafts',
  'scheduledDrafts',
]

/** The dataset tabs follow: the workspace's when the tool knows it, else the first one listed */
export function resolveWorkspaceDataset(defaults: VisionStorageDefaults): string {
  return defaults.datasets.includes(defaults.defaultDataset)
    ? defaults.defaultDataset
    : defaults.datasets[0]
}

/** Lives under Vision's prefix, so the error boundary's "Clear cache" resets it too */
export function getVisionStorageKey(projectId: string): string {
  return `${VISION_STORAGE_KEY_PREFIX}state:${projectId}`
}

/**
 * Where releases up to 6.20 kept the state. Read once and moved to the current key, so tabs,
 * saved functions and settings survive the upgrade; remove once that window has passed.
 */
export function getLegacyVisionStorageKey(projectId: string): string {
  return `${VISION_STORAGE_KEY_PREFIX}vista:${projectId}`
}

/**
 * Where the classic tool keeps the query in its editor, with its params, dataset, API version and
 * perspective. Read when no state is stored yet, so an upgrade from the classic tool keeps that
 * query; left in place, since the classic tool still reads it on releases that have it.
 */
export function getClassicVisionStorageKey(projectId: string): string {
  return `${VISION_STORAGE_KEY_PREFIX}${projectId}`
}

function readStoredState(storage: Storage, projectId: string): string | null {
  const key = getVisionStorageKey(projectId)
  const current = storage.getItem(key)
  if (current !== null) {
    return current
  }
  const legacyKey = getLegacyVisionStorageKey(projectId)
  const legacy = storage.getItem(legacyKey)
  if (legacy !== null) {
    try {
      storage.setItem(key, legacy)
      storage.removeItem(legacyKey)
    } catch {
      // Quota exceeded: keep reading the legacy key until a save succeeds
    }
  }
  return legacy
}

export function resolveDefaultSettings(defaults: VisionStorageDefaults): VisionSettings {
  const apiVersion = prefixApiVersion(defaults.defaultApiVersion)
  return {
    datasetMode: 'auto',
    dataset: resolveWorkspaceDataset(defaults),
    apiVersion: validateApiVersion(apiVersion) ? apiVersion : DEFAULT_API_VERSION,
    // Published, not `global`: the studio defaults to drafts, which a production client without a
    // token never sees, so a query that works here would come back empty there
    perspective: 'published',
    variant: 'global',
    includeSourceMap: false,
    useCdn: false,
  }
}

export function createTabOptions(settings: VisionSettings): VisionTabOptions {
  return {...settings}
}

export function createTab(settings: VisionSettings, tab: VisionTabInit = {}): VisionTab {
  return {
    id: uuid(),
    title: undefined,
    query: '',
    rawParams: DEFAULT_PARAMS,
    autoRefetch: false,
    sharedId: undefined,
    ...tab,
    options: {...createTabOptions(settings), ...tab.options},
  }
}

export function createInitialState(defaults: VisionStorageDefaults): VisionPersistedState {
  const settings = resolveDefaultSettings(defaults)
  const tab = createTab(settings)
  return {
    version: STATE_VERSION,
    tabs: [tab],
    activeTabId: tab.id,
    settings,
    sidebar: {expanded: false, drawer: null},
    panels: {...DEFAULT_PANELS},
    historyDiff: {hiddenFields: [...DEFAULT_HIDDEN_DIFF_FIELDS]},
    ai: {...DEFAULT_AI_SETTINGS},
    editor: {...DEFAULT_EDITOR_SETTINGS},
    response: {...DEFAULT_RESPONSE_SETTINGS},
    exportSnippets: {
      order: [...DEFAULT_EXPORT_SNIPPET_SETTINGS.order],
      hidden: [...DEFAULT_EXPORT_SNIPPET_SETTINGS.hidden],
    },
    functions: [],
    closedTabs: [],
    openedSavedQueries: [],
  }
}

/**
 * The classic tool's `pinnedRelease` (and state saved before `global` existed) reads as `global`,
 * and its `previewDrafts`, the API's old name for `drafts`, as `drafts`; `null` is how the API
 * default is stored (see `saveVisionState`)
 */
function sanitizePerspective(value: unknown): VisionPerspective {
  if (value === 'pinnedRelease') return 'global'
  if (value === 'previewDrafts') return 'drafts'
  if (value === null) return undefined
  return VISION_PERSPECTIVES.includes(value as VisionPerspective)
    ? (value as VisionPerspective)
    : undefined
}

/**
 * The stored dataset mode, or `undefined` to use the fallback. A dataset pinned before the pin
 * button gave way to Auto and overrides is an override of that dataset, and one that followed
 * the workspace is Auto; a pin of a dataset the project no longer has reads as Auto too. State
 * saved before `datasetMode` existed always stored a dataset: the workspace's was the default
 * back then, so it reads as Auto, any other one was chosen on purpose and is an override.
 */
function sanitizeDatasetMode(
  value: Record<string, unknown>,
  dataset: string | undefined,
  defaults: VisionStorageDefaults,
): VisionDatasetMode | undefined {
  switch (value.datasetMode) {
    case 'auto':
    case 'workspace':
      return 'auto'
    case 'override':
    case 'pinned':
      return dataset === undefined ? 'auto' : 'override'
    default:
      if (dataset === undefined || 'datasetMode' in value) return undefined
      return dataset === resolveWorkspaceDataset(defaults) ? 'auto' : 'override'
  }
}

/**
 * The options stored for a tab or as the settings, each field falling back to `fallback` when
 * missing or unusable
 */
function sanitizeOptions(
  value: Record<string, unknown>,
  fallback: VisionTabOptions,
  defaults: VisionStorageDefaults,
): VisionTabOptions {
  const dataset =
    typeof value.dataset === 'string' && defaults.datasets.includes(value.dataset)
      ? value.dataset
      : undefined
  const datasetMode = sanitizeDatasetMode(value, dataset, defaults) ?? fallback.datasetMode
  const apiVersion = typeof value.apiVersion === 'string' ? value.apiVersion : fallback.apiVersion
  return {
    datasetMode,
    // On `auto` the stored dataset only seeded the pin button, which is gone: it reads as the
    // workspace's, so a later override starts from what the tab queried
    dataset:
      datasetMode === 'auto' ? resolveWorkspaceDataset(defaults) : (dataset ?? fallback.dataset),
    apiVersion: validateApiVersion(apiVersion) ? apiVersion : fallback.apiVersion,
    perspective:
      'perspective' in value ? sanitizePerspective(value.perspective) : fallback.perspective,
    variant:
      value.variant === 'none' || value.variant === 'global' ? value.variant : fallback.variant,
    includeSourceMap:
      typeof value.includeSourceMap === 'boolean'
        ? value.includeSourceMap
        : fallback.includeSourceMap,
    useCdn: typeof value.useCdn === 'boolean' ? value.useCdn : fallback.useCdn,
  }
}

function sanitizeSettings(
  value: unknown,
  fallback: VisionSettings,
  defaults: VisionStorageDefaults,
): VisionSettings {
  return isPlainObject(value) ? sanitizeOptions(value, fallback, defaults) : fallback
}

function sanitizeTab(
  value: unknown,
  settings: VisionSettings,
  defaults: VisionStorageDefaults,
): VisionTab | null {
  if (!isPlainObject(value) || typeof value.id !== 'string') {
    return null
  }
  const options = isPlainObject(value.options) ? value.options : {}

  return createTab(settings, {
    id: value.id,
    title: typeof value.title === 'string' ? value.title : undefined,
    query: typeof value.query === 'string' ? value.query : '',
    rawParams: typeof value.rawParams === 'string' ? value.rawParams : DEFAULT_PARAMS,
    autoRefetch: value.autoRefetch === true,
    options: sanitizeOptions(options, createTabOptions(settings), defaults),
    sharedId: typeof value.sharedId === 'string' ? value.sharedId : undefined,
  })
}

const DRAWERS: readonly VisionDrawer[] = ['closed-tabs', 'shared', 'delta', 'mutate', 'settings']

/** The Restore tabs drawer took the place of the Saved queries drawer, and opens where it was open */
function sanitizeSidebar(value: unknown): VisionSidebarState {
  if (!isPlainObject(value)) {
    return {expanded: false, drawer: null}
  }
  const stored = value.drawer === 'saved' ? 'closed-tabs' : value.drawer
  return {
    expanded: value.expanded === true,
    drawer: DRAWERS.find((drawer) => drawer === stored) ?? null,
  }
}

/**
 * The Options, Lint and Functions panel stays collapsed unless it was explicitly expanded, the
 * params show as JSON unless the form was chosen, and the result as JSON unless another view was;
 * state saved before any of them existed reads that way. The params flag stored while the params
 * could collapse is dropped.
 */
function sanitizePanels(value: unknown): VisionPanelsState {
  const panels = isPlainObject(value) ? value : {}
  return {
    request: panels.request === true,
    paramsView: panels.paramsView === 'form' ? 'form' : 'json',
    resultViewer: sanitizeResultViewer(panels),
  }
}

/**
 * State saved before JSON became the default kept the view as `resultView`, written whether or
 * not it was chosen: its `tree` was the default then, so only `graph` reads as a choice
 */
function sanitizeResultViewer(panels: Record<string, unknown>): VisionResultView {
  if (!('resultViewer' in panels)) return panels.resultView === 'graph' ? 'graph' : 'json'
  return panels.resultViewer === 'tree' ||
    panels.resultViewer === 'graph' ||
    panels.resultViewer === 'documents'
    ? panels.resultViewer
    : 'json'
}

/** Unique, trimmed paths; state saved before the setting existed hides the default fields */
function sanitizeHistoryDiff(value: unknown): VisionHistoryDiffSettings {
  const fields = isPlainObject(value) ? value.hiddenFields : undefined
  if (!Array.isArray(fields)) return {hiddenFields: [...DEFAULT_HIDDEN_DIFF_FIELDS]}
  return {
    hiddenFields: [
      ...new Set(
        fields.flatMap((field) =>
          typeof field === 'string' && field.trim() ? [field.trim()] : [],
        ),
      ),
    ],
  }
}

/** A setting stays on unless it was switched off; state saved before the settings existed has all on */
function sanitizeAiSettings(value: unknown): VisionAiSettings {
  const ai = isPlainObject(value) ? value : {}
  return {
    enabled: ai.enabled !== false,
    generateQuery: ai.generateQuery !== false,
    editQuery: ai.editQuery !== false,
    fixLint: ai.fixLint !== false,
    generateMutations: ai.generateMutations !== false,
    explainQuery: ai.explainQuery !== false,
  }
}

/** A setting stays on unless it was switched off; state saved before the settings existed has all on */
function sanitizeEditorSettings(value: unknown): VisionEditorSettings {
  const editor = isPlainObject(value) ? value : {}
  return {autoFormatOnResize: editor.autoFormatOnResize !== false}
}

/**
 * Resolving sync tags stays on unless it was switched off, and the Content Source Map features stay
 * off unless they were switched on; state saved before a setting existed reads as its default
 */
function sanitizeResponseSettings(value: unknown): VisionResponseSettings {
  const response = isPlainObject(value) ? value : {}
  return {
    resolveSyncTags: response.resolveSyncTags !== false,
    sourceMapEnabled: response.sourceMapEnabled === true,
    resultSourceMap:
      response.resultSourceMap === 'withKeyArraySelector' ? 'withKeyArraySelector' : true,
  }
}

function isExportSnippetId(value: unknown): value is VisionExportSnippetId {
  return EXPORT_SNIPPET_IDS.includes(value as VisionExportSnippetId)
}

/**
 * Every snippet once, in the stored order, with snippets added since the order was saved at the
 * end; the dialog always has a tab to show, so hiding every snippet shows them all again
 */
export function sanitizeExportSnippetSettings(value: unknown): VisionExportSnippetSettings {
  const stored = isPlainObject(value) ? value : {}
  const known = (list: unknown) => [
    ...new Set(Array.isArray(list) ? list.filter(isExportSnippetId) : []),
  ]
  const order = known(stored.order)
  for (const id of EXPORT_SNIPPET_IDS) {
    if (!order.includes(id)) order.push(id)
  }
  const hidden = known(stored.hidden)
  return {order, hidden: hidden.length < order.length ? hidden : []}
}

/** Saved functions with an id and a declaration, the first of each id; state saved before had none */
function sanitizeFunctions(value: unknown): VisionSavedFunction[] {
  if (!Array.isArray(value)) return []
  const functions: VisionSavedFunction[] = []
  const seenIds = new Set<string>()
  for (const candidate of value) {
    if (
      isPlainObject(candidate) &&
      typeof candidate.id === 'string' &&
      typeof candidate.declaration === 'string' &&
      !seenIds.has(candidate.id)
    ) {
      seenIds.add(candidate.id)
      functions.push({id: candidate.id, declaration: candidate.declaration})
    }
  }
  return functions
}

/** Unique keys; state saved before saved queries opened as tabs has none */
function sanitizeOpenedSavedQueries(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return [...new Set(value.filter((key): key is string => typeof key === 'string'))]
}

/**
 * The closed tabs that validate and are not due to be purged, the first of each tab id and none
 * of an open tab, since tab ids key the runners; state saved before tabs could be restored has none
 */
function sanitizeClosedTabs(
  value: unknown,
  openTabs: VisionTab[],
  settings: VisionSettings,
  defaults: VisionStorageDefaults,
): VisionClosedTab[] {
  if (!Array.isArray(value)) return []
  const closedTabs: VisionClosedTab[] = []
  const seenIds = new Set(openTabs.map((tab) => tab.id))
  for (const candidate of value) {
    if (!isPlainObject(candidate) || typeof candidate.closedAt !== 'string') continue
    const tab = sanitizeTab(candidate.tab, settings, defaults)
    if (tab && !seenIds.has(tab.id)) {
      seenIds.add(tab.id)
      closedTabs.push({tab, closedAt: candidate.closedAt})
    }
  }
  return keepRecentClosedTabs(closedTabs, Date.now())
}

/**
 * A fresh state whose tab holds the query the classic tool last showed, with its params and
 * request options, or the fresh state as it is when the classic tool left no query. The classic
 * tool ran queries on the `raw` perspective until another one was picked, and its
 * `pinnedRelease` reads as `global`.
 */
function seedFromClassicTool(
  storage: Storage,
  projectId: string,
  initial: VisionPersistedState,
  defaults: VisionStorageDefaults,
): VisionPersistedState {
  let classic: unknown
  try {
    classic = JSON.parse(storage.getItem(getClassicVisionStorageKey(projectId)) || 'null')
  } catch {
    return initial
  }
  if (!isPlainObject(classic) || typeof classic.query !== 'string' || !classic.query.trim()) {
    return initial
  }

  const tab = createTab(initial.settings, {
    id: initial.activeTabId,
    query: classic.query,
    rawParams: typeof classic.params === 'string' ? classic.params : DEFAULT_PARAMS,
    options: sanitizeOptions(
      {perspective: 'raw', ...classic},
      createTabOptions(initial.settings),
      defaults,
    ),
  })
  return {...initial, tabs: [tab]}
}

/**
 * Parses and sanitizes a serialized `VisionPersistedState` without inventing a fallback tab when
 * none is stored, so writers and `storage` listeners can merge deterministically.
 */
export function parseStoredVisionState(
  raw: string,
  defaults: VisionStorageDefaults,
): VisionPersistedState | null {
  let stored: unknown
  try {
    stored = JSON.parse(raw)
  } catch {
    return null
  }
  if (!isPlainObject(stored) || stored.version !== STATE_VERSION) {
    return null
  }

  const settings = sanitizeSettings(stored.settings, resolveDefaultSettings(defaults), defaults)
  // Tab ids key the spawned runners and the React list, so a duplicated id keeps its first tab only
  const tabs: VisionTab[] = []
  const seenIds = new Set<string>()
  for (const candidate of Array.isArray(stored.tabs) ? stored.tabs : []) {
    const tab = sanitizeTab(candidate, settings, defaults)
    if (tab && !seenIds.has(tab.id)) {
      seenIds.add(tab.id)
      tabs.push(tab)
    }
  }
  const activeTabId =
    typeof stored.activeTabId === 'string' && tabs.some((tab) => tab.id === stored.activeTabId)
      ? stored.activeTabId
      : (tabs[0]?.id ?? '')

  return {
    version: STATE_VERSION,
    tabs,
    activeTabId,
    settings,
    sidebar: sanitizeSidebar(stored.sidebar),
    panels: sanitizePanels(stored.panels),
    historyDiff: sanitizeHistoryDiff(stored.historyDiff),
    ai: sanitizeAiSettings(stored.ai),
    editor: sanitizeEditorSettings(stored.editor),
    response: sanitizeResponseSettings(stored.response),
    exportSnippets: sanitizeExportSnippetSettings(stored.exportSnippets),
    functions: sanitizeFunctions(stored.functions),
    closedTabs: sanitizeClosedTabs(stored.closedTabs, tabs, settings, defaults),
    openedSavedQueries: sanitizeOpenedSavedQueries(stored.openedSavedQueries),
  }
}

export function readStoredVisionState(
  projectId: string,
  defaults: VisionStorageDefaults,
): VisionPersistedState | null {
  try {
    const raw = getStorage()?.getItem(getVisionStorageKey(projectId)) ?? null
    return raw === null ? null : parseStoredVisionState(raw, defaults)
  } catch {
    return null
  }
}

/**
 * Loads the persisted state for a project, dropping anything that no longer validates (unknown
 * datasets, malformed tabs, ...). Returns a fresh state when nothing usable is stored; when
 * nothing is stored at all, its tab holds the query the classic tool last showed.
 */
export function loadVisionState(
  projectId: string,
  defaults: VisionStorageDefaults,
): VisionPersistedState {
  const initial = createInitialState(defaults)
  const storage = getStorage()
  if (!storage) return initial

  let raw: string | null
  try {
    raw = readStoredState(storage, projectId)
  } catch {
    return initial
  }
  if (raw === null) {
    return seedFromClassicTool(storage, projectId, initial, defaults)
  }

  const parsed = parseStoredVisionState(raw, defaults)
  if (!parsed) return initial
  return parsed.tabs.length > 0
    ? parsed
    : {...parsed, tabs: initial.tabs, activeTabId: initial.activeTabId}
}

function pickValue<T>(base: T, older: T, newer: T): T {
  return dequal(newer, base) ? older : newer
}

function mergeFields<T extends object>(base: T, older: T, newer: T): T {
  if (dequal(newer, base)) return older
  if (dequal(older, base)) return newer
  const merged = {...older}
  for (const key of Object.keys(newer) as (keyof T)[]) {
    merged[key] = pickValue(base[key], older[key], newer[key])
  }
  return merged
}

function mergeOptions(
  base: VisionTabOptions,
  older: VisionTabOptions,
  newer: VisionTabOptions,
): VisionTabOptions {
  if (dequal(newer, base)) return older
  if (dequal(older, base)) return newer
  const datasetChanged = newer.datasetMode !== base.datasetMode || newer.dataset !== base.dataset
  return {
    ...mergeFields(base, older, newer),
    datasetMode: datasetChanged ? newer.datasetMode : older.datasetMode,
    dataset: datasetChanged ? newer.dataset : older.dataset,
  }
}

function mergeTab(base: VisionTab | undefined, older: VisionTab, newer: VisionTab): VisionTab {
  if (!base || dequal(older, base)) return newer
  if (dequal(newer, base)) return older
  return {
    ...mergeFields(base, older, newer),
    options: mergeOptions(base.options, older.options, newer.options),
  }
}

function hasReorderedTabs(base: VisionTab[], next: VisionTab[]): boolean {
  const nextIds = new Set(next.map((tab) => tab.id))
  const baseOrder = base.filter((tab) => nextIds.has(tab.id)).map((tab) => tab.id)
  const baseIds = new Set(baseOrder)
  const nextOrder = next.filter((tab) => baseIds.has(tab.id)).map((tab) => tab.id)
  return nextOrder.some((id, index) => id !== baseOrder[index])
}

function mergeTabs(
  base: VisionTab[],
  older: VisionTab[],
  newer: VisionTab[],
  fallbackSettings: VisionSettings,
): VisionTab[] {
  const baseById = new Map(base.map((tab) => [tab.id, tab]))
  const olderById = new Map(older.map((tab) => [tab.id, tab]))
  const newerById = new Map(newer.map((tab) => [tab.id, tab]))

  const mergedById = new Map<string, VisionTab>()
  for (const id of new Set([...olderById.keys(), ...newerById.keys()])) {
    const olderTab = olderById.get(id)
    const newerTab = newerById.get(id)
    const baseTab = baseById.get(id)
    if (olderTab && newerTab) {
      mergedById.set(id, mergeTab(baseTab, olderTab, newerTab))
    } else {
      const survivor = (olderTab ?? newerTab)!
      // Closed on the other side since `base`; stays closed unless this side edited it since `base`
      if (!baseTab || !dequal(survivor, baseTab)) {
        mergedById.set(id, survivor)
      }
    }
  }

  const [primary, secondary] = hasReorderedTabs(base, newer) ? [newer, older] : [older, newer]
  const primaryIds = new Set(primary.map((tab) => tab.id))
  const firstSharedIndex = secondary.findIndex((tab) => primaryIds.has(tab.id))
  const leading =
    firstSharedIndex > 0
      ? secondary.slice(0, firstSharedIndex).flatMap((tab) => mergedById.get(tab.id) ?? [])
      : []
  const placed = new Set(leading.map((tab) => tab.id))
  const ordered = [...leading]
  for (const tab of primary) {
    const merged = mergedById.get(tab.id)
    if (merged && !placed.has(merged.id)) {
      placed.add(merged.id)
      ordered.push(merged)
    }
  }
  for (let i = 0; i < secondary.length; i++) {
    const tab = secondary[i]
    const merged = mergedById.get(tab.id)
    if (!merged || placed.has(merged.id)) continue
    placed.add(merged.id)
    const prevId = i > 0 ? secondary[i - 1].id : undefined
    const prevIndex =
      prevId && baseById.has(merged.id) ? ordered.findIndex((entry) => entry.id === prevId) : -1
    if (prevIndex >= 0) {
      ordered.splice(prevIndex + 1, 0, merged)
    } else {
      ordered.push(merged)
    }
  }
  return ordered.length > 0 ? ordered : [createTab(fallbackSettings)]
}

function mergeFunctions(
  base: VisionSavedFunction[],
  older: VisionSavedFunction[],
  newer: VisionSavedFunction[],
): VisionSavedFunction[] {
  if (dequal(newer, base)) return older
  if (dequal(older, base)) return newer
  const baseById = new Map(base.map((fn) => [fn.id, fn]))
  const olderById = new Map(older.map((fn) => [fn.id, fn]))
  const newerById = new Map(newer.map((fn) => [fn.id, fn]))
  const changedNewer = newer.filter((fn) => !dequal(fn, baseById.get(fn.id)))
  const seen = new Set<string>()
  const ordered: VisionSavedFunction[] = []
  for (const candidate of [...changedNewer, ...older, ...newer]) {
    if (seen.has(candidate.id)) continue
    const olderFn = olderById.get(candidate.id)
    const newerFn = newerById.get(candidate.id)
    const baseFn = baseById.get(candidate.id)
    const kept =
      olderFn && newerFn
        ? baseFn
          ? pickValue(baseFn, olderFn, newerFn)
          : newerFn
        : baseFn
          ? undefined
          : (newerFn ?? olderFn)
    if (kept) {
      seen.add(kept.id)
      ordered.push(kept)
    }
  }
  return ordered
}

function mergeClosedTabs(
  base: VisionClosedTab[],
  older: VisionClosedTab[],
  newer: VisionClosedTab[],
  openTabs: VisionTab[],
): VisionClosedTab[] {
  const openIds = new Set(openTabs.map((tab) => tab.id))
  const baseById = new Map(base.map((entry) => [entry.tab.id, entry]))
  const olderById = new Map(older.map((entry) => [entry.tab.id, entry]))
  const newerById = new Map(newer.map((entry) => [entry.tab.id, entry]))

  const candidates: VisionClosedTab[] = []
  for (const id of new Set([...newerById.keys(), ...olderById.keys()])) {
    if (openIds.has(id)) continue
    const olderEntry = olderById.get(id)
    const newerEntry = newerById.get(id)
    if (olderEntry && newerEntry) {
      const olderTime = Date.parse(olderEntry.closedAt)
      const newerTime = Date.parse(newerEntry.closedAt)
      if (olderTime !== newerTime) {
        candidates.push(olderTime > newerTime ? olderEntry : newerEntry)
      } else {
        const baseEntry = baseById.get(id)
        candidates.push(baseEntry ? pickValue(baseEntry, olderEntry, newerEntry) : newerEntry)
      }
    } else if (!baseById.has(id)) {
      candidates.push((newerEntry ?? olderEntry)!)
    }
  }

  candidates.sort((a, b) => Date.parse(b.closedAt) - Date.parse(a.closedAt))
  const deduped: VisionClosedTab[] = []
  for (const entry of candidates) {
    if (!deduped.some((kept) => hasSameContent(kept.tab, entry.tab))) {
      deduped.push(entry)
    }
  }
  return keepRecentClosedTabs(deduped, Date.now())
}

/**
 * Three-way merges concurrent changes from `older` and `newer` against their last common `base`
 * snapshot. Unchanged fields keep `older`'s updates, changed fields apply `newer`'s, and tabs
 * closed on one side stay closed unless the other side edited them since `base`.
 */
export function mergeVisionState(
  base: VisionPersistedState,
  older: VisionPersistedState,
  newer: VisionPersistedState,
): VisionPersistedState {
  const settings = mergeOptions(base.settings, older.settings, newer.settings)
  const tabs = mergeTabs(base.tabs, older.tabs, newer.tabs, settings)
  const tabIds = new Set(tabs.map((tab) => tab.id))
  const preferredActiveId = pickValue(base.activeTabId, older.activeTabId, newer.activeTabId)
  const activeTabId =
    [preferredActiveId, newer.activeTabId, older.activeTabId].find((id) => tabIds.has(id)) ??
    tabs[0].id

  return {
    version: STATE_VERSION,
    tabs,
    activeTabId,
    settings,
    sidebar: mergeFields(base.sidebar, older.sidebar, newer.sidebar),
    panels: mergeFields(base.panels, older.panels, newer.panels),
    historyDiff: mergeFields(base.historyDiff, older.historyDiff, newer.historyDiff),
    ai: mergeFields(base.ai, older.ai, newer.ai),
    editor: mergeFields(base.editor, older.editor, newer.editor),
    response: mergeFields(base.response, older.response, newer.response),
    exportSnippets: sanitizeExportSnippetSettings(
      mergeFields(base.exportSnippets, older.exportSnippets, newer.exportSnippets),
    ),
    functions: mergeFunctions(base.functions, older.functions, newer.functions),
    closedTabs: mergeClosedTabs(base.closedTabs, older.closedTabs, newer.closedTabs, tabs),
    openedSavedQueries: [...new Set([...older.openedSavedQueries, ...newer.openedSavedQueries])],
  }
}

/**
 * The API default perspective is `undefined`, which `JSON.stringify` leaves out, and a missing
 * field reads as "not stored" and falls back to the settings' perspective on load; written as
 * `null` the choice survives
 */
function persistPerspective(key: string, value: unknown): unknown {
  return key === 'perspective' && value === undefined ? null : value
}

export function saveVisionState(projectId: string, state: VisionPersistedState): void {
  try {
    const storage = getStorage()
    if (!storage) return
    const key = getVisionStorageKey(projectId)
    const serialized = JSON.stringify(state, persistPerspective)
    if (storage.getItem(key) === serialized) return
    storage.setItem(key, serialized)
  } catch {
    // Quota exceeded: the session keeps working, it just will not be restored
  }
}

/**
 * Reads, merges and writes in as tight a synchronous step as `localStorage` allows: re-reads right
 * before `setItem` so a write that landed while merging and serializing is merged in too.
 */
export function mergeAndSaveVisionState(
  projectId: string,
  defaults: VisionStorageDefaults,
  base: VisionPersistedState,
  local: VisionPersistedState,
): {next: VisionPersistedState; hadStored: boolean} {
  const key = getVisionStorageKey(projectId)
  // Stored state without a valid tab has nothing to merge with
  const parseStored = (raw: string | null) => {
    const parsed = raw === null ? null : parseStoredVisionState(raw, defaults)
    return parsed && parsed.tabs.length > 0 ? parsed : null
  }
  let stored: VisionPersistedState | null = null
  let next = local
  try {
    const storage = getStorage()
    if (!storage) return {next, hadStored: false}
    let raw = storage.getItem(key)
    stored = parseStored(raw)
    next = stored ? mergeVisionState(base, stored, local) : local
    let serialized = JSON.stringify(next, persistPerspective)
    if (raw === serialized) return {next, hadStored: stored !== null}
    const latestRaw = storage.getItem(key)
    if (latestRaw !== raw) {
      raw = latestRaw
      stored = parseStored(raw)
      next = stored ? mergeVisionState(base, stored, local) : local
      serialized = JSON.stringify(next, persistPerspective)
    }
    if (raw !== serialized) {
      storage.setItem(key, serialized)
    }
  } catch {
    // Quota exceeded: the session keeps working, it just will not be restored
  }
  return {next, hadStored: stored !== null}
}

export function clearVisionState(projectId: string): void {
  const storage = getStorage()
  storage?.removeItem(getVisionStorageKey(projectId))
  storage?.removeItem(getLegacyVisionStorageKey(projectId))
}
