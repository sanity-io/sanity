import {afterEach, describe, expect, it} from 'vitest'

import {studioLocaleStrings} from '../../i18n/bundles/studio/resources'
import {
  findFirstGuideTarget,
  findGuideTarget,
  getBeatIndexAfterStepDone,
  getBlockerRects,
  getCalloutLabelPosition,
  getCoachCardPosition,
  matchesGuideTarget,
  padRect,
  unionRects,
} from '../coach'
import {
  gettingStartedVariantsGuide,
  isDefinitionNamed,
  isOnVariantsOverview,
  isOnVariantsTool,
  isPracticeCopyOpen,
} from '../guides/gettingStartedVariants'
import {type StudioGuideCheckContext} from '../types'

const viewport = {width: 1200, height: 800}

function ctxAt(url: string): StudioGuideCheckContext {
  const {pathname, search} = new URL(url, 'https://studio.test')
  return {location: {pathname, search}, document}
}

describe('getBlockerRects', () => {
  it('covers everything around the hole and leaves the hole open', () => {
    const rects = getBlockerRects({top: 100, left: 200, width: 50, height: 20}, viewport)
    expect(rects).toEqual([
      {top: 0, left: 0, width: 1200, height: 100},
      {top: 120, left: 0, width: 1200, height: 680},
      {top: 100, left: 0, width: 200, height: 20},
      {top: 100, left: 250, width: 950, height: 20},
    ])
  })

  it('drops the sides a hole at the screen edge leaves empty', () => {
    const rects = getBlockerRects({top: 0, left: 0, width: 100, height: 40}, viewport)
    expect(rects).toEqual([
      {top: 40, left: 0, width: 1200, height: 760},
      {top: 0, left: 100, width: 1100, height: 40},
    ])
  })
})

describe('getCoachCardPosition', () => {
  const card = {width: 320, height: 200}

  it('places the card below the lit control when there is room', () => {
    expect(
      getCoachCardPosition({top: 40, left: 100, width: 80, height: 30}, card, viewport),
    ).toEqual({top: 82, left: 100})
  })

  it('places the card above a control near the bottom', () => {
    expect(
      getCoachCardPosition({top: 740, left: 100, width: 80, height: 30}, card, viewport),
    ).toEqual({top: 528, left: 100})
  })

  it('places the card beside a tall lit surface', () => {
    // A pane down the left of the screen: no room above or below
    expect(
      getCoachCardPosition({top: 50, left: 0, width: 400, height: 740}, card, viewport),
    ).toEqual({top: 50, left: 412})
  })

  it('skips a side that would cover a labelled part of the surface', () => {
    // A box near the top with a labelled heading just below it: the card goes to the right
    const lit = {top: 100, left: 100, width: 400, height: 100}
    const heading = {top: 210, left: 100, width: 300, height: 20}
    expect(getCoachCardPosition(lit, card, viewport, [heading])).toEqual({top: 100, left: 512})
  })

  it('places the card at the bottom centre over a surface that fills the screen', () => {
    expect(
      getCoachCardPosition({top: 0, left: 0, width: 1200, height: 800}, card, viewport),
    ).toEqual({top: 576, left: 440})
  })
})

describe('finding targets', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('finds an anchor or a selector, and only on screen', () => {
    document.body.innerHTML =
      '<button data-tour-anchor="a" style="width:10px;height:10px;display:block"></button>' +
      '<div hidden><button data-testid="b"></button></div>'
    // jsdom has no layout: give the elements a size
    for (const element of document.querySelectorAll('button')) {
      element.getBoundingClientRect = () => ({width: 10, height: 10}) as DOMRect
    }
    expect(findGuideTarget({anchor: 'a'})).not.toBeNull()
    expect(findGuideTarget({selector: '[data-testid="b"]'})).toBeNull()
    expect(findFirstGuideTarget([{selector: '[data-testid="b"]'}, {anchor: 'a'}])).toBe(
      document.querySelector('[data-tour-anchor="a"]'),
    )
  })

  it('skips a copy that is mounted out of view, for the one on screen', () => {
    document.body.innerHTML =
      '<button data-testid="m" id="below"></button><button data-testid="m" id="here"></button>'
    const below = document.getElementById('below')!
    const here = document.getElementById('here')!
    below.getBoundingClientRect = () => ({top: 5000, left: 10, width: 20, height: 20}) as DOMRect
    here.getBoundingClientRect = () => ({top: 100, left: 10, width: 20, height: 20}) as DOMRect
    expect(findGuideTarget({selector: '[data-testid="m"]'})).toBe(here)
  })

  it('matches an element to a target by anchor or selector', () => {
    document.body.innerHTML = '<button data-tour-anchor="a" data-testid="b"></button>'
    const button = document.querySelector('button')!
    expect(matchesGuideTarget(button, {anchor: 'a'})).toBe(true)
    expect(matchesGuideTarget(button, {anchor: 'c'})).toBe(false)
    expect(matchesGuideTarget(button, {selector: '[data-testid="b"]'})).toBe(true)
  })

  it('grows a rect by its padding', () => {
    expect(padRect({top: 10, left: 10, width: 20, height: 20}, 4)).toEqual({
      top: 6,
      left: 6,
      width: 28,
      height: 28,
    })
  })
})

describe('Show me checks', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    document.title = ''
  })

  it('a practice copy is an open document whose title starts with ZZ Tour', () => {
    document.body.innerHTML = '<div data-tour-anchor="document-header-navigation"></div>'
    document.title = 'Salt & Ember | Studio'
    expect(isPracticeCopyOpen(ctxAt('/'))).toBe(false)
    document.title = 'ZZ Tour Salt & Ember | Studio'
    expect(isPracticeCopyOpen(ctxAt('/'))).toBe(true)
    document.body.innerHTML = ''
    expect(isPracticeCopyOpen(ctxAt('/'))).toBe(false)
  })

  it('the Variants tool is its overview or a definition page', () => {
    expect(isOnVariantsTool(ctxAt('/test/variants'))).toBe(true)
    expect(isOnVariantsTool(ctxAt('/test/variants/abc'))).toBe(true)
    expect(isOnVariantsTool(ctxAt('/test/structure'))).toBe(false)
  })

  it('the list of definitions is the Variants tool without a definition open', () => {
    expect(isOnVariantsOverview(ctxAt('/test/variants'))).toBe(true)
    expect(isOnVariantsOverview(ctxAt('/test/variants/abc'))).toBe(false)
  })

  it('a definition is named once its title field has text', () => {
    document.body.innerHTML = '<input data-testid="variant-form-title" value="" />'
    expect(isDefinitionNamed(ctxAt('/'))).toBe(false)
    document.querySelector('input')!.value = 'Tour members'
    expect(isDefinitionNamed(ctxAt('/'))).toBe(true)
  })
})

describe('the getting started guide', () => {
  const keys = gettingStartedVariantsGuide.steps.flatMap((step) => [
    step.title,
    step.body,
    ...(step.where ? [step.where] : []),
    ...(step.showMe ?? []).flatMap((beat) => [
      beat.text,
      ...(beat.callouts ?? []).map((callout) => callout.label),
    ]),
  ])

  it('has text in the studio locale for every key it uses', () => {
    const missing = keys.filter((key) => !(key in studioLocaleStrings))
    expect(missing).toEqual([])
  })

  it('gives every step "Show me" beats, each with something to light', () => {
    for (const step of gettingStartedVariantsGuide.steps) {
      expect(step.showMe?.length, step.id).toBeGreaterThan(0)
      for (const beat of step.showMe ?? []) expect(beat.targets.length, step.id).toBeGreaterThan(0)
    }
  })

  it('keeps step ids unique', () => {
    const ids = gettingStartedVariantsGuide.steps.map((step) => step.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('getCalloutLabelPosition', () => {
  it('puts the label to the right of the part, centred on it', () => {
    expect(
      getCalloutLabelPosition({top: 100, left: 100, width: 200, height: 40}, viewport),
    ).toEqual({top: 106, left: 308})
  })

  it('puts the label below the part when on the right it would cover another part', () => {
    // Two pickers side by side in a header, like Variant and Version
    const variant = {top: 40, left: 470, width: 100, height: 24}
    const version = {top: 40, left: 600, width: 100, height: 24}
    expect(getCalloutLabelPosition(variant, viewport, [version])).toEqual({top: 72, left: 470})
  })

  it('puts the label below the part when there is no room on the right', () => {
    expect(
      getCalloutLabelPosition({top: 100, left: 1000, width: 150, height: 30}, viewport),
    ).toEqual({top: 138, left: 960})
  })
})

describe('getBeatIndexAfterStepDone', () => {
  const beat = (kind: 'action' | 'surface') => ({kind, targets: [{anchor: 'x'}], text: 'k'})
  const beats = [beat('action'), beat('surface'), beat('action'), beat('surface')]

  it('goes to the next surface still to introduce', () => {
    expect(getBeatIndexAfterStepDone(beats, 0)).toBe(1)
    expect(getBeatIndexAfterStepDone(beats, 2)).toBe(3)
  })

  it('stays on a surface beat', () => {
    expect(getBeatIndexAfterStepDone(beats, 1)).toBe(1)
  })

  it('ends when no surface is left', () => {
    expect(getBeatIndexAfterStepDone([beat('action'), beat('action')], 0)).toBeNull()
  })
})

describe('unionRects', () => {
  it('holds all the rects', () => {
    expect(
      unionRects([
        {top: 10, left: 10, width: 10, height: 10},
        {top: 0, left: 30, width: 5, height: 40},
      ]),
    ).toEqual({top: 0, left: 10, width: 25, height: 40})
  })
})
