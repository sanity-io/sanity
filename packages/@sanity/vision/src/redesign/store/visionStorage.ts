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
export const MAX_ANCESTOR_WRITE_IDS = 32

export interface VisionStorageMeta {
  writeId: string
  ancestors: string[]
}

export interface StoredVisionRecord {
  state: VisionPersistedState
  raw: string
  meta: VisionStorageMeta | null
}

export type CompareAndSaveResult = 'written' | 'unchanged' | 'stale' | 'overwritten' | 'failed'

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

function sanitizeSyncMeta(value: unknown): VisionStorageMeta | null {
  if (!isPlainObject(value) || typeof value.writeId !== 'string' || !value.writeId) {
    return null
  }
  const ancestors = Array.isArray(value.ancestors)
    ? [
        ...new Set(
          value.ancestors.filter(
            (id): id is string => typeof id === 'string' && id.length > 0 && id !== value.writeId,
          ),
        ),
      ].slice(0, MAX_ANCESTOR_WRITE_IDS)
    : []
  return {writeId: value.writeId, ancestors}
}

export function hasWriteInLineage(meta: VisionStorageMeta | null, writeId: string): boolean {
  return meta !== null && (meta.writeId === writeId || meta.ancestors.includes(writeId))
}

export function createNextSyncMeta(parents: (VisionStorageMeta | null)[]): VisionStorageMeta {
  const writeId = uuid()
  const ancestors: string[] = []
  const seen = new Set<string>([writeId])
  const add = (id: string) => {
    if (ancestors.length >= MAX_ANCESTOR_WRITE_IDS || seen.has(id)) return
    seen.add(id)
    ancestors.push(id)
  }
  for (const parent of parents) {
    if (parent) add(parent.writeId)
  }
  for (const parent of parents) {
    if (!parent) continue
    for (const id of parent.ancestors) {
      add(id)
    }
  }
  return {writeId, ancestors}
}

function parseStoredState(
  raw: string,
  defaults: VisionStorageDefaults,
  initial: VisionPersistedState,
):
  | (Omit<VisionPersistedState, 'activeTabId'> & {
      storedActiveTabId: unknown
      meta: VisionStorageMeta | null
    })
  | null {
  let stored: unknown
  try {
    stored = JSON.parse(raw)
  } catch {
    return null
  }

  if (!isPlainObject(stored) || stored.version !== STATE_VERSION) {
    return null
  }

  const settings = sanitizeSettings(stored.settings, initial.settings, defaults)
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

  return {
    version: STATE_VERSION,
    tabs,
    storedActiveTabId: stored.activeTabId,
    meta: sanitizeSyncMeta(stored._sync),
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

/**
 * Parses and sanitizes a serialized `VisionPersistedState` along with its raw string and sync
 * lineage metadata, or returns `null` when `raw` is not a current state payload.
 */
export function parseVisionStateRecord(
  raw: string,
  defaults: VisionStorageDefaults,
  initial: VisionPersistedState = createInitialState(defaults),
): StoredVisionRecord | null {
  const parsed = parseStoredState(raw, defaults, initial)
  if (!parsed) return null
  const {storedActiveTabId, meta, ...rest} = parsed
  if (rest.tabs.length === 0) {
    return {
      state: {
        ...rest,
        tabs: initial.tabs,
        activeTabId: initial.activeTabId,
      },
      raw,
      meta,
    }
  }
  const activeTabId =
    typeof storedActiveTabId === 'string' && rest.tabs.some((tab) => tab.id === storedActiveTabId)
      ? storedActiveTabId
      : rest.tabs[0].id
  return {state: {...rest, activeTabId}, raw, meta}
}

/**
 * Parses and sanitizes a serialized `VisionPersistedState`, dropping anything that no longer
 * validates (unknown datasets, malformed tabs, ...), or returns `null` when `raw` is not a
 * current state payload.
 */
export function parseVisionState(
  raw: string,
  defaults: VisionStorageDefaults,
  initial: VisionPersistedState = createInitialState(defaults),
): VisionPersistedState | null {
  return parseVisionStateRecord(raw, defaults, initial)?.state ?? null
}

/**
 * Reads the state currently stored under the current key along with its raw string and sync
 * lineage metadata, without inventing a fallback tab when none is stored.
 */
export function readStoredVisionRecord(
  projectId: string,
  defaults: VisionStorageDefaults,
): StoredVisionRecord | null {
  const storage = getStorage()
  if (!storage) return null
  let raw: string | null
  try {
    raw = storage.getItem(getVisionStorageKey(projectId))
  } catch {
    return null
  }
  if (raw === null) return null
  const parsed = parseStoredState(raw, defaults, createInitialState(defaults))
  if (!parsed) return null
  const {storedActiveTabId, meta, ...rest} = parsed
  const activeTabId =
    typeof storedActiveTabId === 'string' && rest.tabs.some((tab) => tab.id === storedActiveTabId)
      ? storedActiveTabId
      : (rest.tabs[0]?.id ?? '')
  return {state: {...rest, activeTabId}, raw, meta}
}

/**
 * Reads the state currently stored under the current key without inventing a fallback tab when
 * none is stored, so writers can merge deterministically against what another window saved.
 */
export function readStoredVisionState(
  projectId: string,
  defaults: VisionStorageDefaults,
): VisionPersistedState | null {
  return readStoredVisionRecord(projectId, defaults)?.state ?? null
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
  if (!storage) {
    return initial
  }

  let raw: string | null
  try {
    raw = readStoredState(storage, projectId)
  } catch {
    return initial
  }
  if (raw === null) {
    return seedFromClassicTool(storage, projectId, initial, defaults)
  }

  return parseVisionState(raw, defaults, initial) ?? initial
}

function pickValue<T>(base: T, older: T, newer: T): T {
  return dequal(newer, base) ? older : newer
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
    datasetMode: datasetChanged ? newer.datasetMode : older.datasetMode,
    dataset: datasetChanged ? newer.dataset : older.dataset,
    apiVersion: pickValue(base.apiVersion, older.apiVersion, newer.apiVersion),
    perspective: pickValue(base.perspective, older.perspective, newer.perspective),
    variant: pickValue(base.variant, older.variant, newer.variant),
    includeSourceMap: pickValue(
      base.includeSourceMap,
      older.includeSourceMap,
      newer.includeSourceMap,
    ),
    useCdn: pickValue(base.useCdn, older.useCdn, newer.useCdn),
  }
}

function mergeTab(base: VisionTab | undefined, older: VisionTab, newer: VisionTab): VisionTab {
  if (!base || dequal(older, base)) return newer
  if (dequal(newer, base)) return older
  return {
    id: newer.id,
    title: pickValue(base.title, older.title, newer.title),
    query: pickValue(base.query, older.query, newer.query),
    rawParams: pickValue(base.rawParams, older.rawParams, newer.rawParams),
    options: mergeOptions(base.options, older.options, newer.options),
    autoRefetch: pickValue(base.autoRefetch, older.autoRefetch, newer.autoRefetch),
    sharedId: pickValue(base.sharedId, older.sharedId, newer.sharedId),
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
  for (const [id, olderTab] of olderById) {
    const newerTab = newerById.get(id)
    if (newerTab) {
      mergedById.set(id, mergeTab(baseById.get(id), olderTab, newerTab))
    } else {
      const baseTab = baseById.get(id)
      // Closed in `newer` since `base`; stays closed unless `older` edited it since `base`
      if (!baseTab || !dequal(olderTab, baseTab)) {
        mergedById.set(id, olderTab)
      }
    }
  }
  for (const [id, newerTab] of newerById) {
    if (olderById.has(id)) continue
    const baseTab = baseById.get(id)
    // Closed in `older` since `base`; stays closed unless `newer` edited it since `base`
    if (!baseTab || !dequal(newerTab, baseTab)) {
      mergedById.set(id, newerTab)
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
  const baseById = new Map(base.map((fn) => [fn.id, fn]))
  const olderById = new Map(older.map((fn) => [fn.id, fn]))
  const newerById = new Map(newer.map((fn) => [fn.id, fn]))

  const mergedById = new Map<string, VisionSavedFunction>()
  for (const [id, newerFn] of newerById) {
    const olderFn = olderById.get(id)
    if (olderFn) {
      const baseFn = baseById.get(id)
      mergedById.set(id, baseFn ? pickValue(baseFn, olderFn, newerFn) : newerFn)
    } else if (!baseById.has(id)) {
      mergedById.set(id, newerFn)
    }
  }
  for (const [id, olderFn] of olderById) {
    if (!newerById.has(id) && !baseById.has(id)) {
      mergedById.set(id, olderFn)
    }
  }

  const ordered: VisionSavedFunction[] = []
  const placed = new Set<string>()
  for (const fn of newer) {
    const merged = mergedById.get(fn.id)
    if (!merged) continue
    const baseFn = baseById.get(fn.id)
    if (!baseFn || !dequal(fn, baseFn)) {
      placed.add(merged.id)
      ordered.push(merged)
    }
  }
  for (const fn of older) {
    const merged = mergedById.get(fn.id)
    if (merged && !placed.has(merged.id)) {
      placed.add(merged.id)
      ordered.push(merged)
    }
  }
  for (const fn of newer) {
    const merged = mergedById.get(fn.id)
    if (merged && !placed.has(merged.id)) {
      placed.add(merged.id)
      ordered.push(merged)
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
  for (const [id, newerEntry] of newerById) {
    if (openIds.has(id)) continue
    const olderEntry = olderById.get(id)
    if (olderEntry) {
      const olderTime = Date.parse(olderEntry.closedAt)
      const newerTime = Date.parse(newerEntry.closedAt)
      if (olderTime !== newerTime) {
        candidates.push(olderTime > newerTime ? olderEntry : newerEntry)
      } else {
        const baseEntry = baseById.get(id)
        candidates.push(baseEntry ? pickValue(baseEntry, olderEntry, newerEntry) : newerEntry)
      }
    } else if (!baseById.has(id)) {
      candidates.push(newerEntry)
    }
  }
  for (const [id, olderEntry] of olderById) {
    if (!openIds.has(id) && !newerById.has(id) && !baseById.has(id)) {
      candidates.push(olderEntry)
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
  const activeTabId = tabIds.has(preferredActiveId)
    ? preferredActiveId
    : tabIds.has(newer.activeTabId)
      ? newer.activeTabId
      : tabIds.has(older.activeTabId)
        ? older.activeTabId
        : tabs[0].id

  return {
    version: STATE_VERSION,
    tabs,
    activeTabId,
    settings,
    sidebar: {
      expanded: pickValue(base.sidebar.expanded, older.sidebar.expanded, newer.sidebar.expanded),
      drawer: pickValue(base.sidebar.drawer, older.sidebar.drawer, newer.sidebar.drawer),
    },
    panels: {
      request: pickValue(base.panels.request, older.panels.request, newer.panels.request),
      paramsView: pickValue(
        base.panels.paramsView,
        older.panels.paramsView,
        newer.panels.paramsView,
      ),
      resultViewer: pickValue(
        base.panels.resultViewer,
        older.panels.resultViewer,
        newer.panels.resultViewer,
      ),
    },
    historyDiff: {
      hiddenFields: pickValue(
        base.historyDiff.hiddenFields,
        older.historyDiff.hiddenFields,
        newer.historyDiff.hiddenFields,
      ),
    },
    ai: {
      enabled: pickValue(base.ai.enabled, older.ai.enabled, newer.ai.enabled),
      generateQuery: pickValue(
        base.ai.generateQuery,
        older.ai.generateQuery,
        newer.ai.generateQuery,
      ),
      editQuery: pickValue(base.ai.editQuery, older.ai.editQuery, newer.ai.editQuery),
      fixLint: pickValue(base.ai.fixLint, older.ai.fixLint, newer.ai.fixLint),
      generateMutations: pickValue(
        base.ai.generateMutations,
        older.ai.generateMutations,
        newer.ai.generateMutations,
      ),
      explainQuery: pickValue(base.ai.explainQuery, older.ai.explainQuery, newer.ai.explainQuery),
    },
    editor: {
      autoFormatOnResize: pickValue(
        base.editor.autoFormatOnResize,
        older.editor.autoFormatOnResize,
        newer.editor.autoFormatOnResize,
      ),
    },
    response: {
      resolveSyncTags: pickValue(
        base.response.resolveSyncTags,
        older.response.resolveSyncTags,
        newer.response.resolveSyncTags,
      ),
      sourceMapEnabled: pickValue(
        base.response.sourceMapEnabled,
        older.response.sourceMapEnabled,
        newer.response.sourceMapEnabled,
      ),
      resultSourceMap: pickValue(
        base.response.resultSourceMap,
        older.response.resultSourceMap,
        newer.response.resultSourceMap,
      ),
    },
    exportSnippets: sanitizeExportSnippetSettings({
      order: pickValue(
        base.exportSnippets.order,
        older.exportSnippets.order,
        newer.exportSnippets.order,
      ),
      hidden: pickValue(
        base.exportSnippets.hidden,
        older.exportSnippets.hidden,
        newer.exportSnippets.hidden,
      ),
    }),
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

/**
 * Writes `state` with sync lineage metadata only if storage still holds `expectedRaw`. Checks
 * again immediately after `setItem` so concurrent writers in separate processes can detect an
 * immediate overwrite and retry.
 */
export function compareAndSaveVisionState(
  projectId: string,
  state: VisionPersistedState,
  expectedRaw: string | null,
  meta: VisionStorageMeta,
): CompareAndSaveResult {
  try {
    const storage = getStorage()
    if (!storage) return 'failed'
    const key = getVisionStorageKey(projectId)
    const currentRaw = storage.getItem(key)
    if (currentRaw !== expectedRaw) return 'stale'
    const serialized = JSON.stringify({...state, _sync: meta}, persistPerspective)
    if (currentRaw === serialized) return 'unchanged'
    storage.setItem(key, serialized)
    if (storage.getItem(key) !== serialized) return 'overwritten'
    return 'written'
  } catch {
    // Quota exceeded: the session keeps working, it just will not be restored
    return 'failed'
  }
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

export function clearVisionState(projectId: string): void {
  const storage = getStorage()
  storage?.removeItem(getVisionStorageKey(projectId))
  storage?.removeItem(getLegacyVisionStorageKey(projectId))
}
