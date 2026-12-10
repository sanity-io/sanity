import {STUDIO_TOURS} from './studioTours'
import {
  isStudioGuide,
  type StudioChangeTour,
  type StudioTour,
  type StudioTourContext,
} from './types'

export {STUDIO_TOURS}

/**
 * The tours that apply to this studio, in registry order.
 *
 * @internal
 */
export function getAvailableTours(
  ctx: StudioTourContext,
  tours: readonly StudioTour[] = STUDIO_TOURS,
): StudioTour[] {
  return tours.filter((tour) => tour.steps.length > 0 && (tour.isAvailable?.(ctx) ?? true))
}

/** @internal */
export function getTourById(
  id: string,
  tours: readonly StudioTour[] = STUDIO_TOURS,
): StudioTour | undefined {
  return tours.find((tour) => tour.id === id)
}

/**
 * The tour to start on its own: the first available tour that has not been seen and whose first
 * step's element is on screen. Guides never start on their own. Returns `undefined` when none
 * qualifies.
 *
 * @internal
 */
export function pickAutoStartTour(options: {
  tours: readonly StudioTour[]
  ctx: StudioTourContext
  isSeen: (tourId: string) => boolean
  hasAnchor: (anchor: string) => boolean
}): StudioChangeTour | undefined {
  const {ctx, hasAnchor, isSeen, tours} = options
  return getAvailableTours(ctx, tours)
    .filter((tour): tour is StudioChangeTour => !isStudioGuide(tour))
    .find((tour) => !isSeen(tour.id) && hasAnchor(tour.steps[0].anchor))
}

// One auto-started tour per page load, however many times the tours component mounts
let autoStartClaimed = false

/**
 * Claims the single auto-start of this page load. Returns `true` the first time only.
 *
 * @internal
 */
export function claimAutoStart(): boolean {
  if (autoStartClaimed) return false
  autoStartClaimed = true
  return true
}

/** @internal */
export function hasClaimedAutoStart(): boolean {
  return autoStartClaimed
}

/**
 * Resets the auto-start claim. Only for tests.
 *
 * @internal
 */
export function resetAutoStartClaimForTests(): void {
  autoStartClaimed = false
}
