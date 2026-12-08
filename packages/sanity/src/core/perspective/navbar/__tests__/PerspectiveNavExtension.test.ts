import {describe, expect, it} from 'vitest'

import {type GlobalPerspectiveNavParts, resolveGlobalPerspective} from '../PerspectiveNavExtension'

const parts: GlobalPerspectiveNavParts = {
  variants: 'variants',
  releases: 'releases',
  stock: 'stock',
  placement: 'navbar',
}

describe('resolveGlobalPerspective', () => {
  it('draws the stock parts without an extension', () => {
    expect(resolveGlobalPerspective(undefined, parts)).toBe('stock')
  })

  it('draws the stock parts when the extension has no render', () => {
    expect(resolveGlobalPerspective({releasesMenuFooter: 'row'}, parts)).toBe('stock')
  })

  it("draws the extension's render, given the stock parts", () => {
    const seen: GlobalPerspectiveNavParts[] = []
    const result = resolveGlobalPerspective(
      {
        render: (given) => {
          seen.push(given)
          return 'custom'
        },
      },
      parts,
    )
    expect(result).toBe('custom')
    expect(seen).toEqual([parts])
  })

  it('lets the extension draw nothing', () => {
    expect(resolveGlobalPerspective({render: () => null}, parts)).toBeNull()
  })
})
