import {
  getClockVersion,
  getNow,
  resetClock,
  setClock,
  setClockStorage,
  subscribeClock,
} from '../clock'
// The mock Content Lake for releases: it keeps release objects in this browser (localStorage), per workspace,
// because the new fields and states do not exist in Content Lake yet. Same shape as ../fieldSync/mockLake.ts:
// injectable storage, subscribe + getVersion for useSyncExternalStore. Swap it for the real actions later; the
// callers only use the functions below.
//
// Faked here, and how:
//  - The server's timers. Time comes from the shared prototype clock (../clock.ts), so every tool moves it together.
//    Whenever the clock is ahead of the store, `tick` catches the releases up: armed → live → ended (and recurring
//    campaigns to next year). The UI labels the clock as a prototype control.
//  - Content. Releases point at lanes from a fixture index (fixtures.ts), not at the dataset's documents.
//  - Gates read the index's validation and stage fields; the real gates query validation and Workflows.
import {
  type Actor,
  apply,
  campaignWindows,
  type Criteria,
  criteriaMembers,
  type Member,
  isReleaseError,
  type MenuRelease,
  menuReleases,
  PLAN_LIMITS,
  type LaneEntry,
  type Release,
  type ReleaseAction,
  type ReleaseError,
  testEndDate,
  tick,
  type VariantDefinition,
  type World,
} from './contract'
import {definitionsFor, indexFor, releasesFor, type Workspace} from './fixtures'

// v7: lane keys join with '__' (= Lake carrier ids). v6: fixtures from seed/mv-matrix.ts (new members). v5: multi-variant, a composed version's lane id is keyOf(definitions). v3: time moved to the shared clock (v2: Growth lost its campaigns, D12). Older stored data is dropped.
const KEY = (ws: Workspace) => `variants-tooling:releases:v7:${ws}`

interface Store {
  /** The clock time the timers last ran to. When the shared clock is ahead, the next read catches up. */
  tickedTo: string
  releases: Release[]
}

/** Storage is injectable so check.mts runs in Node. */
export interface Storage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

const memory = (): Storage => {
  const map = new Map<string, string>()
  return {getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v)}
}

let storage: Storage = typeof localStorage === 'undefined' ? memory() : localStorage
const stores = new Map<Workspace, Store>()
const listeners = new Set<() => void>()
let version = 0

function seed(ws: Workspace): Store {
  return {tickedTo: getNow(ws), releases: releasesFor(ws)}
}

function store(ws: Workspace): Store {
  let s = stores.get(ws)
  if (!s) {
    try {
      const raw = storage.getItem(KEY(ws))
      s = raw ? (JSON.parse(raw) as Store) : seed(ws)
    } catch {
      s = seed(ws)
    }
    stores.set(ws, s)
  }
  // Another tool moved the clock: run the timers up to it. Written quietly (no notify): the clock already notified,
  // and this runs during a read.
  const clock = getNow(ws)
  if (clock > s.tickedTo) {
    s = {
      tickedTo: clock,
      releases: tick({releases: s.releases, index: indexFor(ws)}, clock).releases,
    }
    stores.set(ws, s)
    storage.setItem(KEY(ws), JSON.stringify(s))
  }
  return s
}

function save(ws: Workspace, s: Store) {
  stores.set(ws, s)
  storage.setItem(KEY(ws), JSON.stringify(s))
  version++
  listeners.forEach((l) => l())
}

export function setStorage(next: Storage) {
  storage = next
  setClockStorage(next)
  stores.clear()
}

/** Fires on release writes and on clock moves. */
export const subscribe = (listener: () => void) => {
  listeners.add(listener)
  const off = subscribeClock(listener)
  return () => {
    listeners.delete(listener)
    off()
  }
}
/** Changes on every write and every clock move: a snapshot key for useSyncExternalStore. */
export const getVersion = () => `${version}:${getClockVersion()}`

// --- Reads ----------------------------------------------------------------------------------------------------

/** The shared clock's time for this workspace (unchanged name, so callers need nothing new). */
export const now = (ws: Workspace) => getNow(ws)
export const listReleases = (ws: Workspace): Release[] => store(ws).releases
export const getRelease = (ws: Workspace, id: string): Release | undefined =>
  store(ws).releases.find((r) => r._id === id || r._id === `_.releases.${id}`)
export const laneIndex = (ws: Workspace): LaneEntry[] => indexFor(ws)
export const definitions = (ws: Workspace): VariantDefinition[] => definitionsFor(ws)
/**
 * Versions the criteria match now (multi-variant, MV): a version matches `dimension: value` when ANY definition in its
 * set has it, so de-DE + Loyal customers matches both `locale: de-DE` and `audience: loyal-customers`.
 */
export const matchingVersions = (ws: Workspace, criteria: Criteria | undefined): Member[] =>
  criteriaMembers(criteria, indexFor(ws))
/** The Release row of the perspective menu (RL1), in menu order. Flips and tests are not in it. */
export const releasesForMenu = (ws: Workspace): MenuRelease[] =>
  menuReleases(store(ws).releases, getNow(ws))
export const world = (ws: Workspace): World => ({releases: store(ws).releases, index: indexFor(ws)})

/** X-T1/X-T3: every test, with its end date read from its release (D2). */
export function listTests(ws: Workspace) {
  return store(ws)
    .releases.filter((r) => r.metadata.behaviour === 'experiment')
    .map((r) => ({release: r, end: testEndDate(r), arms: r.metadata.experiment?.arms ?? []}))
}

/** P-T3: campaign windows for a campaign value. */
export const windowsFor = (ws: Workspace, campaign: string) =>
  campaignWindows(store(ws).releases, campaign)

// --- Writes ---------------------------------------------------------------------------------------------------

const studioUser: Actor = {kind: 'user', id: 'me'}

/** Run one action. Returns the error when the rules refuse it; nothing is written then. */
export function dispatch(
  ws: Workspace,
  action: ReleaseAction,
  by: Actor = studioUser,
): ReleaseError | undefined {
  const s = store(ws)
  const result = apply({releases: s.releases, index: indexFor(ws)}, action, {
    now: getNow(ws),
    by,
    limits: PLAN_LIMITS[ws],
  })
  if (isReleaseError(result)) return result
  save(ws, {...s, releases: result.releases})
  return undefined
}

/** Prototype control: move the shared clock. The release timers catch up on the next read. */
export function setNow(ws: Workspace, iso: string) {
  setClock(ws, iso)
}

/** Prototype control: clock back to the start and releases back to the fixtures. */
export function reset(ws: Workspace) {
  resetClock(ws)
  save(ws, seed(ws))
}
