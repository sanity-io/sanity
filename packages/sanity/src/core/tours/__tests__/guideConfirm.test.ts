import {describe, expect, it} from 'vitest'

import {
  applyGuideChecks,
  confirmGuideSteps,
  EMPTY_GUIDE_PROGRESS,
  type GuideProgress,
} from '../guideProgress'
import {
  isDefinitionCreatedSinceStart,
  isVariantVersionInRelease,
} from '../guides/gettingStartedVariants'
import {
  type StudioGuideCheckContext,
  type StudioGuideConfirmContext,
  type StudioGuideStep,
} from '../types'

function ctxAt(url: string): StudioGuideCheckContext {
  const {pathname, search} = new URL(url, 'https://studio.test')
  return {location: {pathname, search}, document}
}

interface FetchCall {
  query: string
  params: Record<string, unknown>
}

/** A dataset that answers every query with `answer`, and records what it was asked. */
function datasetAnswering(answer: unknown) {
  const calls: FetchCall[] = []
  const client: StudioGuideConfirmContext['client'] = {
    fetch: ((query: string, params: Record<string, unknown>) => {
      calls.push({query, params})
      return Promise.resolve(answer)
    }) as StudioGuideConfirmContext['client']['fetch'],
  }
  return {client, calls}
}

const STARTED = '2026-12-10T09:00:00.000Z'

describe('isDefinitionCreatedSinceStart', () => {
  it('counts a definition created after the step started', async () => {
    const {client, calls} = datasetAnswering('2026-12-10T09:02:00Z')
    const ctx = {...ctxAt('/test/variants/abc123'), client, startedAt: STARTED}
    expect(await isDefinitionCreatedSinceStart(ctx)).toBe(true)
    expect(calls[0].params).toEqual({id: '_.variants.abc123'})
  })

  it('does not count a definition that existed before the step started', async () => {
    const {client} = datasetAnswering('2026-11-01T09:00:00Z')
    const ctx = {...ctxAt('/test/variants/abc123'), client, startedAt: STARTED}
    expect(await isDefinitionCreatedSinceStart(ctx)).toBe(false)
  })

  it('allows for a dataset clock a little behind the browser', async () => {
    const {client} = datasetAnswering('2026-12-10T08:59:30Z')
    const ctx = {...ctxAt('/test/variants/abc123'), client, startedAt: STARTED}
    expect(await isDefinitionCreatedSinceStart(ctx)).toBe(true)
  })

  it('counts any existing definition when the progress has no start time', async () => {
    const {client} = datasetAnswering('2026-11-01T09:00:00Z')
    expect(await isDefinitionCreatedSinceStart({...ctxAt('/variants/abc123'), client})).toBe(true)
  })

  it('is false off a definition page or for a definition that does not exist', async () => {
    const missing = datasetAnswering(null)
    expect(
      await isDefinitionCreatedSinceStart({...ctxAt('/variants/x'), client: missing.client}),
    ).toBe(false)
    const off = datasetAnswering('2026-12-10T09:02:00Z')
    expect(await isDefinitionCreatedSinceStart({...ctxAt('/variants'), client: off.client})).toBe(
      false,
    )
    expect(off.calls).toEqual([])
  })
})

describe('isVariantVersionInRelease', () => {
  it('asks for versions of the selected variant in the selected release', async () => {
    const {client, calls} = datasetAnswering(1)
    const ctx = {
      ...ctxAt('/test/structure/book;a?perspective=rSpring&variant=variant%3AAb12'),
      client,
    }
    expect(await isVariantVersionInRelease(ctx)).toBe(true)
    expect(calls[0].params).toEqual({release: 'rSpring', variantId: 'Ab12'})
  })

  it('is false when the release holds no version of the variant', async () => {
    const {client} = datasetAnswering(0)
    const ctx = {...ctxAt('/s?perspective=rSpring&variant=variant%3AAb12'), client}
    expect(await isVariantVersionInRelease(ctx)).toBe(false)
  })

  it('does not ask without a release or a variant', async () => {
    const {client, calls} = datasetAnswering(1)
    expect(
      await isVariantVersionInRelease({...ctxAt('/s?perspective=drafts&variant=Ab12'), client}),
    ).toBe(false)
    expect(await isVariantVersionInRelease({...ctxAt('/s?perspective=rSpring'), client})).toBe(
      false,
    )
    expect(calls).toEqual([])
  })
})

describe('confirmGuideSteps', () => {
  const step: StudioGuideStep = {
    id: 'made',
    anchors: [],
    title: 't',
    body: 'b',
    where: 'w',
    startedWhen: (ctx) => ctx.location.search.includes('start'),
    doneWhen: (ctx) => ctx.location.search.includes('page'),
    confirmWhen: (ctx) =>
      ctx.client.fetch<boolean>('*', {}).then((exists) => exists && Boolean(ctx.startedAt)),
  }

  it('leaves the tick to the dataset check, and keeps the start time', () => {
    const started = applyGuideChecks([step], EMPTY_GUIDE_PROGRESS, ctxAt('/?start'), STARTED)
    expect(started.startedAt).toEqual({made: STARTED})
    // The screen check passes, but the step waits for its dataset check
    expect(applyGuideChecks([step], started, ctxAt('/?page')).done).toEqual([])
  })

  it('confirms a started step whose screen check passes', async () => {
    const progress: GuideProgress = {
      ...EMPTY_GUIDE_PROGRESS,
      started: ['made'],
      startedAt: {made: STARTED},
    }
    const yes = datasetAnswering(true)
    expect(
      await confirmGuideSteps([step], progress, {...ctxAt('/?page'), client: yes.client}),
    ).toEqual(['made'])
    const no = datasetAnswering(false)
    expect(
      await confirmGuideSteps([step], progress, {...ctxAt('/?page'), client: no.client}),
    ).toEqual([])
  })

  it('does not query for steps that are done, not started, or not on screen', async () => {
    const {client, calls} = datasetAnswering(true)
    const notStarted = EMPTY_GUIDE_PROGRESS
    const done: GuideProgress = {...EMPTY_GUIDE_PROGRESS, started: ['made'], done: ['made']}
    const started: GuideProgress = {...EMPTY_GUIDE_PROGRESS, started: ['made']}
    await confirmGuideSteps([step], notStarted, {...ctxAt('/?page'), client})
    await confirmGuideSteps([step], done, {...ctxAt('/?page'), client})
    await confirmGuideSteps([step], started, {...ctxAt('/'), client})
    expect(calls).toEqual([])
  })

  it('leaves a step for the next poll when its query fails', async () => {
    const failing: StudioGuideConfirmContext['client'] = {
      fetch: (() =>
        Promise.reject(new Error('offline'))) as StudioGuideConfirmContext['client']['fetch'],
    }
    const progress: GuideProgress = {...EMPTY_GUIDE_PROGRESS, started: ['made']}
    expect(
      await confirmGuideSteps([step], progress, {...ctxAt('/?page'), client: failing}),
    ).toEqual([])
  })
})
