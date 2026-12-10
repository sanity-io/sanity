import {afterEach, describe, expect, it} from 'vitest'

import {
  claimAutoStart,
  getAvailableTours,
  hasClaimedAutoStart,
  pickAutoStartTour,
  resetAutoStartClaimForTests,
  STUDIO_TOURS,
} from '../registry'
import {isStudioGuide, type StudioTour} from '../types'

function tour(id: string, anchors: string[], isAvailable?: StudioTour['isAvailable']): StudioTour {
  return {
    id,
    title: `${id}.title`,
    description: `${id}.description`,
    isAvailable,
    steps: anchors.map((anchor) => ({anchor, title: `${anchor}.title`, body: `${anchor}.body`})),
  }
}

const variantsOnly: StudioTour['isAvailable'] = (ctx) => ctx.variantsEnabled

describe('STUDIO_TOURS', () => {
  it('has unique ids and at least one step per tour', () => {
    const ids = STUDIO_TOURS.map((entry) => entry.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const entry of STUDIO_TOURS) {
      expect(entry.steps.length).toBeGreaterThan(0)
    }
  })

  it('uses i18n keys in the tours namespace for every string', () => {
    for (const entry of STUDIO_TOURS) {
      const keys = [
        entry.title,
        entry.description,
        ...(isStudioGuide(entry)
          ? entry.steps.flatMap((step) => [step.title, step.body, step.where ?? 'tours.'])
          : entry.steps.flatMap((step) => [step.title, step.body, step.previously ?? 'tours.'])),
      ]
      for (const key of keys) expect(key.startsWith('tours.')).toBe(true)
    }
  })

  it('offers no tour when variants are off', () => {
    expect(getAvailableTours({variantsEnabled: false})).toEqual([])
    expect(getAvailableTours({variantsEnabled: true}).length).toBe(STUDIO_TOURS.length)
  })
})

describe('getAvailableTours', () => {
  it('keeps registry order and drops tours that do not apply or have no steps', () => {
    const tours = [tour('a', ['x'], variantsOnly), tour('b', []), tour('c', ['y'])]
    expect(getAvailableTours({variantsEnabled: true}, tours).map((t) => t.id)).toEqual(['a', 'c'])
    expect(getAvailableTours({variantsEnabled: false}, tours).map((t) => t.id)).toEqual(['c'])
  })
})

describe('pickAutoStartTour', () => {
  const tours = [tour('first', ['one', 'two']), tour('second', ['three']), tour('third', ['four'])]
  const ctx = {variantsEnabled: true}

  it('picks the first unseen tour whose first anchor is on screen', () => {
    const picked = pickAutoStartTour({
      tours,
      ctx,
      isSeen: (id) => id === 'first',
      hasAnchor: (anchor) => anchor === 'three' || anchor === 'four',
    })
    expect(picked?.id).toBe('second')
  })

  it('only looks at the first anchor of a tour', () => {
    const picked = pickAutoStartTour({
      tours,
      ctx,
      isSeen: () => false,
      hasAnchor: (anchor) => anchor === 'two',
    })
    expect(picked).toBeUndefined()
  })

  it('picks nothing when every tour was seen', () => {
    expect(
      pickAutoStartTour({tours, ctx, isSeen: () => true, hasAnchor: () => true}),
    ).toBeUndefined()
  })

  it('never picks a guide: a guide starts only from the Tours menu', () => {
    const guide: StudioTour = {
      id: 'guide',
      kind: 'guide',
      title: 'guide.title',
      description: 'guide.description',
      steps: [{id: 'one', anchors: ['one'], title: 'one.title', body: 'one.body'}],
    }
    const picked = pickAutoStartTour({
      tours: [guide, tour('after', ['one'])],
      ctx,
      isSeen: () => false,
      hasAnchor: () => true,
    })
    expect(picked?.id).toBe('after')
  })

  it('skips tours that are not available', () => {
    const picked = pickAutoStartTour({
      tours: [tour('gated', ['one'], variantsOnly), tour('open', ['one'])],
      ctx: {variantsEnabled: false},
      isSeen: () => false,
      hasAnchor: () => true,
    })
    expect(picked?.id).toBe('open')
  })
})

describe('claimAutoStart', () => {
  afterEach(() => resetAutoStartClaimForTests())

  it('allows one auto-start per page load', () => {
    expect(hasClaimedAutoStart()).toBe(false)
    expect(claimAutoStart()).toBe(true)
    expect(claimAutoStart()).toBe(false)
    expect(hasClaimedAutoStart()).toBe(true)
  })
})
