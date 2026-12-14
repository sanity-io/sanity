import {describe, expect, test} from 'vitest'

import {
  getColorLayers,
  getSelectableTone,
  getSurfaceTone,
  isInteractiveElement,
  resolveTone,
  type StudioCardTone,
} from '../cardTone'

const idle = {interactive: false, selected: false, pressed: false, disabled: false}

describe('resolveTone', () => {
  test('keeps an explicit tone', () => {
    expect(resolveTone('critical', 'primary')).toBe('critical')
    expect(resolveTone('default', 'primary')).toBe('default')
  })

  test('inherit takes the tone of the ancestor', () => {
    expect(resolveTone('inherit', 'caution')).toBe('caution')
  })
})

describe('getSurfaceTone', () => {
  test('neutral renders like default', () => {
    expect(getSurfaceTone('neutral')).toBe('default')
  })

  test.each([
    'default',
    'transparent',
    'primary',
    'positive',
    'caution',
    'critical',
    'suggest',
  ] as const)('%s keeps its own colours', (tone) => {
    expect(getSurfaceTone(tone)).toBe(tone)
  })
})

describe('getSelectableTone', () => {
  test('transparent and neutral use the default selectable colours', () => {
    expect(getSelectableTone('transparent')).toBe('default')
    expect(getSelectableTone('neutral')).toBe('default')
  })

  test.each(['default', 'primary', 'positive', 'caution', 'critical', 'suggest'] as const)(
    '%s keeps its own selectable colours',
    (tone) => {
      expect(getSelectableTone(tone)).toBe(tone)
    },
  )
})

describe('isInteractiveElement', () => {
  test('button, a and components are interactive', () => {
    expect(isInteractiveElement('button')).toBe(true)
    expect(isInteractiveElement('a')).toBe(true)
    expect(
      isInteractiveElement(function Link() {
        return null
      }),
    ).toBe(true)
  })

  test('other elements and no element are not', () => {
    expect(isInteractiveElement('div')).toBe(false)
    expect(isInteractiveElement('li')).toBe(false)
    expect(isInteractiveElement(undefined)).toBe(false)
  })
})

describe('getColorLayers', () => {
  const layers = (
    tone: StudioCardTone,
    resolvedTone: Exclude<StudioCardTone, 'inherit'>,
    state = {},
  ) => getColorLayers({tone, resolvedTone, ...idle, ...state})

  test('a plain card declares only its surface colours', () => {
    expect(layers('primary', 'primary')).toEqual([{group: 'surface', tone: 'primary'}])
  })

  test('neutral declares the default surface', () => {
    expect(layers('neutral', 'neutral')).toEqual([{group: 'surface', tone: 'default'}])
  })

  test('an inheriting card declares no surface colours of its own', () => {
    expect(layers('inherit', 'caution')).toEqual([])
  })

  test('an interactive card adds the selectable colours of its tone', () => {
    expect(layers('critical', 'critical', {interactive: true})).toEqual([
      {group: 'surface', tone: 'critical'},
      {group: 'selectable', tone: 'critical'},
    ])
  })

  test('an interactive inheriting card uses the selectable colours of the inherited tone', () => {
    expect(layers('inherit', 'positive', {interactive: true})).toEqual([
      {group: 'selectable', tone: 'positive'},
    ])
  })

  test('a transparent interactive card uses the default selectable colours', () => {
    expect(layers('transparent', 'transparent', {interactive: true})).toEqual([
      {group: 'surface', tone: 'transparent'},
      {group: 'selectable', tone: 'default'},
    ])
  })

  test('selected and pressed use the selectable tokens even when the card is not interactive', () => {
    expect(layers('primary', 'primary', {selected: true})).toEqual([
      {group: 'surface', tone: 'primary'},
      {group: 'selected', tone: 'primary'},
    ])
    expect(layers('primary', 'primary', {pressed: true})).toEqual([
      {group: 'surface', tone: 'primary'},
      {group: 'pressed', tone: 'primary'},
    ])
  })

  test('later layers win: pressed, then selected, then disabled', () => {
    const groups = layers('default', 'default', {
      interactive: true,
      pressed: true,
      selected: true,
      disabled: true,
    }).map((layer) => layer.group)

    expect(groups).toEqual(['surface', 'selectable', 'pressed', 'selected', 'disabled'])
  })
})
