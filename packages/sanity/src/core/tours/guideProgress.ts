import {supportsLocalStorage} from '../util/supportsLocalStorage'
import {type TourSeenStorage} from './seenState'
import {
  type StudioGuide,
  type StudioGuideCheckContext,
  type StudioGuideConfirmContext,
  type StudioGuideStep,
} from './types'

/**
 * How far a person got through a guide. Each list holds step ids.
 *
 * @internal
 */
export interface GuideProgress {
  /** Steps that are ticked: their check passed, or the person ticked them by hand. */
  done: string[]
  /** Steps the person skipped. They do not block completion and are not ticked. */
  skipped: string[]
  /** Steps whose `startedWhen` check has passed at some poll. */
  started: string[]
  /** When each started step started, as an ISO time. Progress stored before this has none. */
  startedAt?: Record<string, string>
}

/** @internal */
export const EMPTY_GUIDE_PROGRESS: GuideProgress = {done: [], skipped: [], started: []}

/** @internal */
export const GUIDE_PROGRESS_KEY_PREFIX = 'sanity-studio:tours:progress:'

/**
 * The localStorage key that holds a guide's progress.
 *
 * Like the seen state, this is deliberately not a Studio preference (`useStudioPreference`): those
 * keys are declared by `@sanity/sdk`, and an undeclared key throws and takes Studio down.
 *
 * @internal
 */
export function getGuideProgressKey(guideId: string): string {
  return `${GUIDE_PROGRESS_KEY_PREFIX}${guideId}`
}

// Without localStorage (private mode, blocked storage) progress still holds for the page load
const progressInMemory = new Map<string, GuideProgress>()

function getDefaultStorage(): TourSeenStorage | null {
  return supportsLocalStorage ? window.localStorage : null
}

function toStringList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : []
}

function toStringRecord(value: unknown): Record<string, string> | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined
  const record: Record<string, string> = {}
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === 'string') record[key] = entry
  }
  return record
}

/** @internal */
export function readGuideProgress(
  guideId: string,
  storage: TourSeenStorage | null = getDefaultStorage(),
): GuideProgress {
  const inMemory = progressInMemory.get(guideId)
  if (inMemory) return inMemory
  if (!storage) return EMPTY_GUIDE_PROGRESS
  try {
    const raw = storage.getItem(getGuideProgressKey(guideId))
    if (!raw) return EMPTY_GUIDE_PROGRESS
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return EMPTY_GUIDE_PROGRESS
    return {
      done: toStringList('done' in parsed ? parsed.done : undefined),
      skipped: toStringList('skipped' in parsed ? parsed.skipped : undefined),
      started: toStringList('started' in parsed ? parsed.started : undefined),
      startedAt: toStringRecord('startedAt' in parsed ? parsed.startedAt : undefined),
    }
  } catch {
    return EMPTY_GUIDE_PROGRESS
  }
}

/** @internal */
export function writeGuideProgress(
  guideId: string,
  progress: GuideProgress,
  storage: TourSeenStorage | null = getDefaultStorage(),
): void {
  progressInMemory.set(guideId, progress)
  if (!storage) return
  try {
    storage.setItem(getGuideProgressKey(guideId), JSON.stringify(progress))
  } catch {
    // Storage full or blocked: the in-memory copy still holds for this page load
  }
}

/** @internal */
export function clearGuideProgress(
  guideId: string,
  storage: TourSeenStorage | null = getDefaultStorage(),
): void {
  progressInMemory.delete(guideId)
  if (!storage) return
  try {
    storage.removeItem(getGuideProgressKey(guideId))
  } catch {
    // Nothing to do
  }
}

function isResolved(progress: GuideProgress, stepId: string): boolean {
  return progress.done.includes(stepId) || progress.skipped.includes(stepId)
}

/**
 * Runs every step's checks once and returns the progress with any newly started or done steps
 * added. Steps tick in any order. Returns the same object when nothing changed, so a caller can
 * skip a write.
 *
 * @internal
 */
export function applyGuideChecks(
  steps: readonly StudioGuideStep[],
  progress: GuideProgress,
  ctx: StudioGuideCheckContext,
  now: string = new Date().toISOString(),
): GuideProgress {
  const started = [...progress.started]
  const startedAt = {...progress.startedAt}
  const done = [...progress.done]
  let changed = false
  for (const step of steps) {
    if (done.includes(step.id) || !step.doneWhen) continue
    let hasStarted = started.includes(step.id)
    // A step starts when its own start check passes. A step without one starts the first time
    // its done check is seen not passing, so a screen that was already in the done state (the
    // Variants tool already open, a variant left selected before Start over) does not tick it.
    const startsNow = step.startedWhen ? step.startedWhen(ctx) : !step.doneWhen(ctx)
    if (!hasStarted && startsNow) {
      started.push(step.id)
      startedAt[step.id] = now
      hasStarted = true
      changed = true
    }
    // A step with a dataset check ticks from `confirmGuideSteps`, not here
    if (hasStarted && !step.confirmWhen && step.doneWhen(ctx)) {
      done.push(step.id)
      changed = true
    }
  }
  if (!changed) return progress
  // A step that is done now is no longer skipped
  return {done, started, startedAt, skipped: progress.skipped.filter((id) => !done.includes(id))}
}

/**
 * Runs the dataset check of every step that is not done, has started and whose screen check
 * passes now, and returns the ids of the steps it confirmed. A check that fails, or throws, leaves
 * its step for the next poll.
 *
 * @internal
 */
export async function confirmGuideSteps(
  steps: readonly StudioGuideStep[],
  progress: GuideProgress,
  ctx: Omit<StudioGuideConfirmContext, 'startedAt'>,
): Promise<string[]> {
  const confirmed: string[] = []
  for (const step of steps) {
    const {confirmWhen, doneWhen, startedWhen} = step
    if (!confirmWhen || !doneWhen || progress.done.includes(step.id)) continue
    if (startedWhen && !progress.started.includes(step.id)) continue
    if (!doneWhen(ctx)) continue
    try {
      if (await confirmWhen({...ctx, startedAt: progress.startedAt?.[step.id]})) {
        confirmed.push(step.id)
      }
    } catch {
      // Offline or a failed query: the next poll tries again
    }
  }
  return confirmed
}

/** Ticks a step by hand. @internal */
export function markGuideStepDone(progress: GuideProgress, stepId: string): GuideProgress {
  if (progress.done.includes(stepId)) return progress
  return {
    ...progress,
    done: [...progress.done, stepId],
    skipped: progress.skipped.filter((id) => id !== stepId),
  }
}

/** Skips a step. A skipped step can still tick later when its check passes. @internal */
export function skipGuideStep(progress: GuideProgress, stepId: string): GuideProgress {
  if (isResolved(progress, stepId)) return progress
  return {...progress, skipped: [...progress.skipped, stepId]}
}

/**
 * What the panel shows for a guide's progress.
 *
 * @internal
 */
export interface GuideSummary {
  /** The first step that is neither done nor skipped, or `undefined` when there is none. */
  currentStep: StudioGuideStep | undefined
  /** Core (not optional) steps that are ticked. */
  doneCount: number
  /** Core (not optional) steps. */
  total: number
  /** Every core step is done or skipped. */
  complete: boolean
}

/** @internal */
export function summarizeGuide(guide: StudioGuide, progress: GuideProgress): GuideSummary {
  const core = guide.steps.filter((step) => !step.optional)
  return {
    currentStep: guide.steps.find((step) => !isResolved(progress, step.id)),
    doneCount: core.filter((step) => progress.done.includes(step.id)).length,
    total: core.length,
    complete: core.every((step) => isResolved(progress, step.id)),
  }
}

/** Where the guide left open in this browser is kept, so a reload or a followed link reopens it. */
export const OPEN_GUIDE_KEY = 'sanity-studio:tours:open-guide'

/**
 * The guide that was open when the page was left, if any. A guide stays open while the person
 * works, across reloads and links, until they close it.
 *
 * @internal
 */
export function readOpenGuideId(
  storage: TourSeenStorage | null = getDefaultStorage(),
): string | null {
  if (!storage) return null
  try {
    return storage.getItem(OPEN_GUIDE_KEY)
  } catch {
    return null
  }
}

/** Remembers the open guide, or forgets it with `null`. @internal */
export function writeOpenGuideId(
  guideId: string | null,
  storage: TourSeenStorage | null = getDefaultStorage(),
): void {
  if (!storage) return
  try {
    if (guideId) storage.setItem(OPEN_GUIDE_KEY, guideId)
    else storage.removeItem(OPEN_GUIDE_KEY)
  } catch {
    // Storage full or blocked: the guide then stays open for this page load only
  }
}
