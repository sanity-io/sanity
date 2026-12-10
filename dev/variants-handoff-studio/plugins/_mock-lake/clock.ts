// The shared prototype clock for every tool on the tooling branch (joint file; drafted by the Content Releases agent,
// agreed with the Personalisation and Localisation agents on 10 Dec). One "now" per workspace, so moving time in the
// Releases tool also moves Campaigns, Tests and Needs attention, and later Localization's Out of date.
//
// Mock only. The real product has no clock to move: the server's timers run on real time. Any UI that moves this
// clock must label itself as a prototype control.

export type ClockWorkspace = 'growth' | 'enterprise'

/** Where every workspace starts: the day the tooling studio was built. */
export const CLOCK_START = '2026-12-10T12:00:00.000Z'

const KEY = (ws: ClockWorkspace) => `variants-tooling:clock:v1:${ws}`

export interface ClockStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

const memory = (): ClockStorage => {
  const map = new Map<string, string>()
  return {getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v)}
}

let storage: ClockStorage = typeof localStorage === 'undefined' ? memory() : localStorage
const listeners = new Set<() => void>()
let version = 0

/** Storage is injectable so scripts and checks run in Node. */
export function setClockStorage(next: ClockStorage) {
  storage = next
  version++
}

export function getNow(ws: ClockWorkspace): string {
  return storage.getItem(KEY(ws)) ?? CLOCK_START
}

export function setClock(ws: ClockWorkspace, iso: string) {
  storage.setItem(KEY(ws), new Date(iso).toISOString())
  version++
  listeners.forEach((l) => l())
}

export const resetClock = (ws: ClockWorkspace) => setClock(ws, CLOCK_START)

export const subscribeClock = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/** Changes whenever any workspace's clock moves: a snapshot key for useSyncExternalStore. */
export const getClockVersion = () => version
