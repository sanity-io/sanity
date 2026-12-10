import {afterEach, describe, expect, it} from 'vitest'

import {
  applyGuideChecks,
  clearGuideProgress,
  EMPTY_GUIDE_PROGRESS,
  getGuideProgressKey,
  type GuideProgress,
  markGuideStepDone,
  readGuideProgress,
  skipGuideStep,
  summarizeGuide,
  writeGuideProgress,
  readOpenGuideId,
  writeOpenGuideId,
} from '../guideProgress'
import {type TourSeenStorage} from '../seenState'
import {type StudioGuide, type StudioGuideCheckContext} from '../types'

function createStorage(): TourSeenStorage & {data: Map<string, string>} {
  const data = new Map<string, string>()
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value)
    },
    removeItem: (key) => {
      data.delete(key)
    },
  }
}

function ctxAt(url: string): StudioGuideCheckContext {
  const {pathname, search} = new URL(url, 'https://studio.test')
  return {location: {pathname, search}, document}
}

/** Three core steps, ticked by URL parameters, and one optional step ticked by hand. */
const guide: StudioGuide = {
  id: 'test-guide',
  kind: 'guide',
  title: 'tours.test.title',
  description: 'tours.test.description',
  steps: [
    {
      id: 'a',
      title: 'a',
      body: 'a',
      doneWhen: (ctx) => ctx.location.search.includes('a=1'),
    },
    {
      id: 'b',
      title: 'b',
      body: 'b',
      doneWhen: (ctx) => ctx.location.search.includes('b=1'),
    },
    {
      id: 'c',
      title: 'c',
      body: 'c',
      startedWhen: (ctx) => ctx.location.search.includes('c-start=1'),
      doneWhen: (ctx) => ctx.location.search.includes('c=1'),
    },
    {id: 'optional', title: 'o', body: 'o', optional: true},
  ],
}

describe('guide progress storage', () => {
  afterEach(() => clearGuideProgress(guide.id, null))

  it('persists under sanity-studio:tours:progress:<id> and reads it back', () => {
    expect(getGuideProgressKey('x')).toBe('sanity-studio:tours:progress:x')
    const storage = createStorage()
    const progress: GuideProgress = {done: ['a'], skipped: ['b'], started: ['c']}
    writeGuideProgress(guide.id, progress, storage)
    expect(JSON.parse(storage.data.get(getGuideProgressKey(guide.id))!)).toEqual(progress)
    // A new page load has no in-memory copy and reads storage
    clearGuideProgress(guide.id, null)
    expect(readGuideProgress(guide.id, storage)).toEqual(progress)
  })

  it('starts empty, and ignores broken or foreign storage values', () => {
    const storage = createStorage()
    expect(readGuideProgress(guide.id, storage)).toEqual(EMPTY_GUIDE_PROGRESS)
    storage.setItem(getGuideProgressKey(guide.id), 'not json')
    expect(readGuideProgress(guide.id, storage)).toEqual(EMPTY_GUIDE_PROGRESS)
    storage.setItem(getGuideProgressKey(guide.id), JSON.stringify({done: ['a', 3], skipped: 'b'}))
    expect(readGuideProgress(guide.id, storage)).toEqual({done: ['a'], skipped: [], started: []})
  })

  it('keeps progress for the page load when there is no storage', () => {
    writeGuideProgress(guide.id, {done: ['a'], skipped: [], started: []}, null)
    expect(readGuideProgress(guide.id, null).done).toEqual(['a'])
    clearGuideProgress(guide.id, null)
    expect(readGuideProgress(guide.id, null)).toEqual(EMPTY_GUIDE_PROGRESS)
  })
})

describe('applyGuideChecks', () => {
  it('ticks steps in any order', () => {
    const opened = applyGuideChecks(guide.steps, EMPTY_GUIDE_PROGRESS, ctxAt('/'))
    const afterB = applyGuideChecks(guide.steps, opened, ctxAt('/?b=1'))
    expect(afterB.done).toEqual(['b'])
    const afterA = applyGuideChecks(guide.steps, afterB, ctxAt('/?a=1'))
    expect(afterA.done).toEqual(['b', 'a'])
    // A step stays ticked when its condition goes away
    expect(applyGuideChecks(guide.steps, afterA, ctxAt('/')).done).toEqual(['b', 'a'])
  })

  it('returns the same object when nothing changed', () => {
    const opened = applyGuideChecks(guide.steps, EMPTY_GUIDE_PROGRESS, ctxAt('/'))
    expect(applyGuideChecks(guide.steps, opened, ctxAt('/'))).toBe(opened)
  })

  it('does not tick a step whose screen was already done when the guide opened', () => {
    // The screen is already in the done state for "a", as after Start over with a selection left
    const atOpen = applyGuideChecks(guide.steps, EMPTY_GUIDE_PROGRESS, ctxAt('/?a=1'))
    expect(atOpen.done).not.toContain('a')
    expect(applyGuideChecks(guide.steps, atOpen, ctxAt('/?a=1')).done).not.toContain('a')
    // Once the step is seen not done, doing it ticks it
    const seen = applyGuideChecks(guide.steps, atOpen, ctxAt('/'))
    expect(seen.started).toContain('a')
    expect(applyGuideChecks(guide.steps, seen, ctxAt('/?a=1')).done).toContain('a')
  })

  it('counts doneWhen only after startedWhen has passed once', () => {
    const notStarted = applyGuideChecks(guide.steps, EMPTY_GUIDE_PROGRESS, ctxAt('/?c=1'))
    expect(notStarted.done).not.toContain('c')
    const started = applyGuideChecks(guide.steps, notStarted, ctxAt('/?c-start=1'))
    expect(started.started).toContain('c')
    expect(started.done).not.toContain('c')
    // The start is remembered, so the start condition does not have to hold any more
    expect(applyGuideChecks(guide.steps, started, ctxAt('/?c=1')).done).toContain('c')
  })

  it('never ticks a step without a check, and unskips a step whose check passes', () => {
    const opened = applyGuideChecks(guide.steps, EMPTY_GUIDE_PROGRESS, ctxAt('/'))
    const skipped = skipGuideStep(opened, 'a')
    const ticked = applyGuideChecks(guide.steps, skipped, ctxAt('/?a=1'))
    expect(ticked.done).toEqual(['a'])
    expect(ticked.skipped).toEqual([])
    expect(ticked.done).not.toContain('optional')
  })
})

describe('summarizeGuide', () => {
  it('counts core steps only, and the current step is the first one not done or skipped', () => {
    let progress = EMPTY_GUIDE_PROGRESS
    expect(summarizeGuide(guide, progress)).toMatchObject({doneCount: 0, total: 3, complete: false})
    expect(summarizeGuide(guide, progress).currentStep?.id).toBe('a')

    progress = markGuideStepDone(progress, 'b')
    expect(summarizeGuide(guide, progress).currentStep?.id).toBe('a')
    progress = skipGuideStep(progress, 'a')
    expect(summarizeGuide(guide, progress)).toMatchObject({doneCount: 1, complete: false})
    expect(summarizeGuide(guide, progress).currentStep?.id).toBe('c')
  })

  it('is complete once every core step is done or skipped, whatever the optional steps', () => {
    let progress = markGuideStepDone(EMPTY_GUIDE_PROGRESS, 'a')
    progress = markGuideStepDone(progress, 'b')
    progress = skipGuideStep(progress, 'c')
    const summary = summarizeGuide(guide, progress)
    expect(summary.complete).toBe(true)
    expect(summary.doneCount).toBe(2)
    // The optional step is still offered
    expect(summary.currentStep?.id).toBe('optional')
    progress = markGuideStepDone(progress, 'optional')
    expect(summarizeGuide(guide, progress).currentStep).toBeUndefined()
  })
})

describe('open guide', () => {
  function memoryStorage() {
    const items = new Map<string, string>()
    return {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => void items.set(key, value),
      removeItem: (key: string) => void items.delete(key),
    }
  }

  it('remembers the open guide until it is closed', () => {
    const storage = memoryStorage()
    expect(readOpenGuideId(storage)).toBeNull()
    writeOpenGuideId('getting-started-variants', storage)
    expect(readOpenGuideId(storage)).toBe('getting-started-variants')
    writeOpenGuideId(null, storage)
    expect(readOpenGuideId(storage)).toBeNull()
  })
})
