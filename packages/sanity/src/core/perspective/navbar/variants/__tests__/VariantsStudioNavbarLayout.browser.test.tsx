import {configure} from '@chromatic-com/vitest'
import noop from 'lodash-es/noop.js'
import {route, RouterProvider, type RouterState} from 'sanity/router'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {expectStable} from '../../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {parseVariantStickyParam} from '../../../../variants/util/variantSelection'
import {
  VariantsStudioNavbarFallback,
  VariantsStudioNavbarLayout,
} from '../VariantsStudioNavbarLayout'

// The fallback stands in for the filters while their chunk loads, so the filters must replace it
// without moving anything. Styles decide that, so it is measured here rather than in jsdom. The
// fallback is a loading state, which is not archived (see sanity-visual-regression).
configure({disableAutoSnapshot: true})

const router = route.create('/', [route.intents('/intent')])

/** The chip's size and where the element after it starts, both relative to the row. */
function measure(rowTestId: string): string {
  const row = page.getByTestId(rowTestId).element()
  const chip = row.querySelector('[data-ui="GlobalPerspectiveButton"]')
  const neighbour = row.querySelector('[data-testid="neighbour"]')
  if (!chip || !neighbour) throw new Error(`${rowTestId} is missing the chip or its neighbour`)
  const rowX = row.getBoundingClientRect().x
  const {width, height} = chip.getBoundingClientRect()
  return [width, height, neighbour.getBoundingClientRect().x - rowX].map(Math.round).join(',')
}

describe('VariantsStudioNavbarLayout fallback', () => {
  it.each([
    {name: 'at the default variant', variant: undefined},
    {name: 'with a variant selected', variant: 'unresolved'},
  ])('takes the same space as the filters it stands in for $name', async ({variant}) => {
    const state: RouterState = variant ? {_searchParams: [['variant', variant]]} : {}
    const rowStyle = {display: 'flex', alignItems: 'center', gap: 4}
    void render(
      <TestWrapper schemaTypes={[]} betaFeatures={{variants: {enabled: true}}}>
        <RouterProvider router={router} state={state} onNavigate={noop}>
          <div data-testid="fallback-row" style={rowStyle}>
            <VariantsStudioNavbarFallback variantSelections={parseVariantStickyParam(variant)} />
            <div data-testid="neighbour">Drafts</div>
          </div>
          <div data-testid="filters-row" style={rowStyle}>
            <VariantsStudioNavbarLayout />
            <div data-testid="neighbour">Drafts</div>
          </div>
        </RouterProvider>
      </TestWrapper>,
    )

    await expect.element(page.getByTestId('variants-nav-menu-button')).toBeVisible()
    await expect.element(page.getByTestId('variants-nav-fallback')).toBeVisible()

    // One combined sample, held still over several re-reads: a single matching re-read could
    // agree before a font or ResizeObserver update moves either box on the next frame
    const [fallback, filters] = (
      await expectStable(() => `${measure('fallback-row')}|${measure('filters-row')}`)
    ).split('|')
    expect(filters).toBe(fallback)
  })
})
