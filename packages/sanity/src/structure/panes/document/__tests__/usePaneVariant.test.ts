import {describe, expect, it} from 'vitest'

import {isSameVariantSelection, resolvePaneVariant} from '../usePaneVariant'

describe('resolvePaneVariant', () => {
  it('follows the navbar while the pane has no variant of its own', () => {
    expect(resolvePaneVariant(undefined, 'variant:lapsed')).toEqual({
      local: false,
      variant: 'variant:lapsed',
    })
    expect(resolvePaneVariant(undefined, undefined)).toEqual({local: false, variant: undefined})
  })

  it('shows the pane variant over the navbar one', () => {
    expect(resolvePaneVariant('variant:loyal', 'variant:lapsed')).toEqual({
      local: true,
      variant: 'variant:loyal',
    })
  })

  it('reads "-" as Default held by the pane, whatever the navbar picks', () => {
    expect(resolvePaneVariant('-', 'variant:lapsed')).toEqual({local: true, variant: undefined})
  })
})

describe('isSameVariantSelection', () => {
  it('compares selections, not their order', () => {
    expect(
      isSameVariantSelection('variant:lapsed,language:Fr12', 'language:Fr12,variant:lapsed'),
    ).toBe(true)
    expect(isSameVariantSelection(undefined, '')).toBe(true)
    expect(isSameVariantSelection('variant:lapsed', undefined)).toBe(false)
  })
})
