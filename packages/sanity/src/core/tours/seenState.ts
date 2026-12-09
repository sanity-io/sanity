import {supportsLocalStorage} from '../util/supportsLocalStorage'

/**
 * The part of `Storage` the seen state uses, so tests can pass their own.
 *
 * @internal
 */
export type TourSeenStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

/** @internal */
export const TOUR_SEEN_KEY_PREFIX = 'sanity-studio:tours:seen:'

/**
 * The localStorage key that records that a tour was seen.
 *
 * This is deliberately not a Studio preference (`useStudioPreference`): those keys are declared
 * by `@sanity/sdk`, and an undeclared key throws and takes Studio down.
 *
 * @internal
 */
export function getTourSeenKey(tourId: string): string {
  return `${TOUR_SEEN_KEY_PREFIX}${tourId}`
}

// Without localStorage (private mode, blocked storage) a tour is still shown only once per page
// load.
const seenInMemory = new Set<string>()

function getDefaultStorage(): TourSeenStorage | null {
  return supportsLocalStorage ? window.localStorage : null
}

/** @internal */
export function isTourSeen(
  tourId: string,
  storage: TourSeenStorage | null = getDefaultStorage(),
): boolean {
  if (seenInMemory.has(tourId)) return true
  if (!storage) return false
  try {
    return storage.getItem(getTourSeenKey(tourId)) !== null
  } catch {
    return false
  }
}

/** @internal */
export function markTourSeen(
  tourId: string,
  storage: TourSeenStorage | null = getDefaultStorage(),
): void {
  seenInMemory.add(tourId)
  if (!storage) return
  try {
    storage.setItem(getTourSeenKey(tourId), new Date().toISOString())
  } catch {
    // Storage full or blocked: the in-memory record still holds for this page load
  }
}

/**
 * Forgets that a tour was seen. For tests and for resetting a tour by hand.
 *
 * @internal
 */
export function clearTourSeen(
  tourId: string,
  storage: TourSeenStorage | null = getDefaultStorage(),
): void {
  seenInMemory.delete(tourId)
  if (!storage) return
  try {
    storage.removeItem(getTourSeenKey(tourId))
  } catch {
    // Nothing to do
  }
}
