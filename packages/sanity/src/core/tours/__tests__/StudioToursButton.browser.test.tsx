import {afterEach, beforeEach, describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {StudioToursButton} from '../components/StudioToursButton'
import {resetAutoStartClaimForTests, STUDIO_TOURS} from '../registry'
import {clearTourSeen, getTourSeenKey, markTourSeen} from '../seenState'

const TOUR_ID = 'variants-document-header'
const AUTO_START_TIMEOUT = 5_000

const ANCHOR_STYLE = {display: 'inline-block', width: 120, height: 32, margin: 40} as const

/**
 * The tours button with stand-ins for the document header: the navigation row and the variants
 * menu are on screen, the releases menu is not, so the document header tour has two steps.
 */
function Harness() {
  return (
    <TestWrapper schemaTypes={[]} betaFeatures={{variants: {enabled: true}}}>
      <div>
        <StudioToursButton />
        <div data-tour-anchor="document-header-navigation" style={ANCHOR_STYLE}>
          <button data-tour-anchor="document-variants-menu" type="button">
            Variants
          </button>
        </div>
      </div>
    </TestWrapper>
  )
}

function clearSeen() {
  for (const tour of STUDIO_TOURS) clearTourSeen(tour.id)
}

// For the auto-start tests: only the tour under test is unseen, so it is the one that starts even
// when another tour's first anchor is also on this screen
function leaveOnlyTourUnderTestUnseen() {
  for (const tour of STUDIO_TOURS) if (tour.id !== TOUR_ID) markTourSeen(tour.id)
}

function overlay() {
  return document.querySelector<HTMLElement>('[data-testid="studio-tour-overlay"]')
}

describe('StudioToursButton', () => {
  beforeEach(() => {
    clearSeen()
    resetAutoStartClaimForTests()
  })
  afterEach(() => {
    clearSeen()
    resetAutoStartClaimForTests()
  })

  it('shows an unseen tour on its anchor once, steps through it, and does not show it again', async () => {
    leaveOnlyTourUnderTestUnseen()
    const first = await render(<Harness />)

    // Starts on its own, on the first step's anchor
    const card = page.getByTestId('studio-tour-card')
    await expect.element(card, {timeout: AUTO_START_TIMEOUT}).toBeVisible()
    expect(overlay()?.dataset.tourId).toBe(TOUR_ID)
    expect(card.element().getAttribute('data-step-anchor')).toBe('document-header-navigation')
    await expect.element(page.getByTestId('studio-tour-step-count')).toHaveTextContent('1 of 2')
    await expect
      .element(page.getByTestId('studio-tour-previously'))
      .toHaveTextContent('Before: Each version had its own chip in this row.')

    // The cut-out sits around the anchor
    const anchorRect = document
      .querySelector('[data-tour-anchor="document-header-navigation"]')!
      .getBoundingClientRect()
    const cutoutRect = page.getByTestId('studio-tour-cutout').element().getBoundingClientRect()
    expect(cutoutRect.left).toBeLessThanOrEqual(anchorRect.left)
    expect(cutoutRect.right).toBeGreaterThanOrEqual(anchorRect.right)

    // Focus moves into the card
    await expect.element(page.getByTestId('studio-tour-next')).toHaveFocus()

    // Next goes to the variants menu; the releases menu is not on screen, so this is the last step
    await userEvent.click(page.getByTestId('studio-tour-next'))
    await expect.element(page.getByTestId('studio-tour-step-count')).toHaveTextContent('2 of 2')
    expect(page.getByTestId('studio-tour-card').element().getAttribute('data-step-anchor')).toBe(
      'document-variants-menu',
    )

    // Back returns to the first step, Next comes back
    await userEvent.click(page.getByTestId('studio-tour-back'))
    await expect.element(page.getByTestId('studio-tour-step-count')).toHaveTextContent('1 of 2')
    await userEvent.click(page.getByTestId('studio-tour-next'))

    // Done ends it and records it as seen
    await userEvent.click(page.getByTestId('studio-tour-done'))
    await expect.poll(() => overlay()).toBeNull()
    expect(window.localStorage.getItem(getTourSeenKey(TOUR_ID))).not.toBeNull()

    // A new page load does not show it again
    await first.unmount()
    resetAutoStartClaimForTests()
    await render(<Harness />)
    await expect.element(page.getByTestId('studio-tours-button')).toBeVisible()
    await new Promise((resolve) => setTimeout(resolve, 2_500))
    expect(overlay()).toBeNull()
  })

  it('ends the tour with Escape and marks it seen', async () => {
    leaveOnlyTourUnderTestUnseen()
    await render(<Harness />)
    await expect
      .element(page.getByTestId('studio-tour-card'), {timeout: AUTO_START_TIMEOUT})
      .toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => overlay()).toBeNull()
    expect(window.localStorage.getItem(getTourSeenKey(TOUR_ID))).not.toBeNull()
  })

  it('lists tours in the navbar menu with a dot on unseen ones, and replays a seen tour', async () => {
    window.localStorage.setItem(getTourSeenKey(TOUR_ID), '2026-01-01T00:00:00.000Z')
    await render(<Harness />)

    await userEvent.click(page.getByTestId('studio-tours-button'))
    const seenItem = page.getByTestId(`studio-tours-menu-item-${TOUR_ID}`)
    const unseenItem = page.getByTestId('studio-tours-menu-item-variants-navbar-perspective')
    await expect.element(seenItem).toBeVisible()
    await expect.element(unseenItem).toBeVisible()
    expect(seenItem.element().querySelector('[data-testid="studio-tours-unseen-dot"]')).toBeNull()
    expect(
      unseenItem.element().querySelector('[data-testid="studio-tours-unseen-dot"]'),
    ).not.toBeNull()

    await userEvent.click(seenItem)
    await expect.element(page.getByTestId('studio-tour-card')).toBeVisible()
    expect(overlay()?.dataset.tourId).toBe(TOUR_ID)
    await expect.element(page.getByTestId('studio-tour-step-count')).toHaveTextContent('1 of 2')
  })

  it('tells the person when nothing of a tour is on screen, without marking it seen', async () => {
    await render(<Harness />)
    // Claim the auto-start by starting a tour by hand
    await userEvent.click(page.getByTestId('studio-tours-button'))
    await userEvent.click(page.getByTestId('studio-tours-menu-item-variants-navbar-perspective'))
    await expect.element(page.getByTestId('studio-tour-card')).toBeVisible()
    expect(page.getByTestId('studio-tour-card').element().textContent).toContain(
      'is not on screen right now',
    )
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => overlay()).toBeNull()
    expect(window.localStorage.getItem(getTourSeenKey('variants-navbar-perspective'))).toBeNull()
  })
})
