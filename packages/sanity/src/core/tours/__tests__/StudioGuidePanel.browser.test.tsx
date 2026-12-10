import {useState} from 'react'
import {afterEach, beforeEach, describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {StudioToursButton} from '../components/StudioToursButton'
import {clearGuideProgress, getGuideProgressKey, writeGuideProgress} from '../guideProgress'
import {gettingStartedVariantsGuide} from '../guides/gettingStartedVariants'
import {resetAutoStartClaimForTests, STUDIO_TOURS} from '../registry'
import {clearTourSeen, getTourSeenKey, markTourSeen} from '../seenState'

const GUIDE_ID = gettingStartedVariantsGuide.id
const TICK_TIMEOUT = 4_000

const ANCHOR_STYLE = {display: 'inline-block', width: 120, height: 32, margin: 40} as const

/** An open menu in the bottom-left corner. */
const BOTTOM_LEFT_MENU_STYLE = {
  position: 'fixed',
  left: 24,
  bottom: 24,
  width: 400,
  height: 400,
} as const

/** Where the document footer actions sit, under the panel's usual corner. */
const BOTTOM_RIGHT_STYLE = {
  position: 'fixed',
  right: 24,
  bottom: 24,
  width: 120,
  height: 32,
} as const

/**
 * The tours button, a stand-in for the navbar Variants link (the first step's anchor), the
 * document header for the tours of changes, and a button that puts a field mark on screen, the
 * done signal of the "Change only what differs" step.
 */
function Harness(props: {variantsLinkAtBottomRight?: boolean; openMenuAtBottomLeft?: boolean}) {
  const {variantsLinkAtBottomRight = false, openMenuAtBottomLeft = false} = props
  const [showMark, setShowMark] = useState(false)
  return (
    <TestWrapper schemaTypes={[]} betaFeatures={{variants: {enabled: true}}}>
      <div>
        <StudioToursButton />
        <a
          data-tour-anchor="navbar-tool-variants"
          href="#variants"
          style={variantsLinkAtBottomRight ? BOTTOM_RIGHT_STYLE : ANCHOR_STYLE}
        >
          Variants
        </a>
        <div data-tour-anchor="document-header-navigation" style={ANCHOR_STYLE}>
          <button data-tour-anchor="document-variants-menu" type="button">
            Variants menu
          </button>
        </div>
        <button data-testid="harness-edit-field" onClick={() => setShowMark(true)} type="button">
          Edit a field
        </button>
        {showMark ? <span data-testid="base-variant-diff-mark">Changed</span> : null}
        {openMenuAtBottomLeft ? <div role="menu" style={BOTTOM_LEFT_MENU_STYLE} /> : null}
      </div>
    </TestWrapper>
  )
}

function resetAll() {
  for (const tour of STUDIO_TOURS) clearTourSeen(tour.id)
  clearGuideProgress(GUIDE_ID)
  resetAutoStartClaimForTests()
}

function panel() {
  return document.querySelector<HTMLElement>('[data-testid="studio-guide-panel"]')
}

function stepStatus(stepId: string) {
  return document
    .querySelector(`[data-testid="studio-guide-step-${stepId}"]`)
    ?.getAttribute('data-status')
}

async function openGuideFromMenu() {
  await userEvent.click(page.getByTestId('studio-tours-button'))
  await userEvent.click(page.getByTestId(`studio-tours-menu-item-${GUIDE_ID}`))
  await expect.element(page.getByTestId('studio-guide-panel')).toBeVisible()
}

describe('StudioGuidePanel', () => {
  beforeEach(() => {
    resetAll()
    // Keep the tours of changes from starting on their own during these tests
    for (const tour of STUDIO_TOURS) if (tour.id !== GUIDE_ID) markTourSeen(tour.id)
  })
  afterEach(resetAll)

  it('is listed first in the Tours menu with a Guide label, and starts as a docked panel', async () => {
    await render(<Harness />)
    await userEvent.click(page.getByTestId('studio-tours-button'))
    const items = document.querySelectorAll('[data-testid^="studio-tours-menu-item-"]')
    expect(items[0]?.getAttribute('data-testid')).toBe(`studio-tours-menu-item-${GUIDE_ID}`)
    expect(items[0]?.textContent).toContain('Guide')
    await userEvent.click(page.getByTestId(`studio-tours-menu-item-${GUIDE_ID}`))

    await expect.element(page.getByTestId('studio-guide-panel')).toBeVisible()
    await expect.element(page.getByTestId('studio-guide-progress')).toHaveTextContent('0 of 8 done')
    // Not a modal overlay: nothing dims Studio, and the page stays clickable
    expect(document.querySelector('[data-testid="studio-tour-overlay"]')).toBeNull()
    expect(panel()?.getAttribute('aria-modal')).toBeNull()
    // The first step is current, with its body and where to look, and its anchor has a ring
    expect(stepStatus('meet-definitions')).toBe('open')
    await expect
      .element(page.getByTestId('studio-guide-where'))
      .toHaveTextContent('Where: In the navbar, select Variants.')
    const ring = page.getByTestId('studio-guide-highlight')
    await expect.element(ring).toBeInTheDocument()
    const anchorRect = document
      .querySelector('[data-tour-anchor="navbar-tool-variants"]')!
      .getBoundingClientRect()
    const ringRect = ring.element().getBoundingClientRect()
    expect(ringRect.left).toBeLessThanOrEqual(anchorRect.left)
    expect(ringRect.right).toBeGreaterThanOrEqual(anchorRect.right)
    expect(getComputedStyle(ring.element()).pointerEvents).toBe('none')
  })

  it("docks bottom right when the current step's element is clear of it", async () => {
    await render(<Harness />)
    await openGuideFromMenu()
    expect(panel()?.getAttribute('data-placement')).toBe('bottom-right')
    await userEvent.click(page.getByTestId('studio-guide-close'))
  })

  it('moves to the bottom-left corner when the element sits in the bottom-right corner', async () => {
    await render(<Harness variantsLinkAtBottomRight />)
    await openGuideFromMenu()
    await expect
      .poll(() => panel()?.getAttribute('data-placement'), {timeout: TICK_TIMEOUT})
      .toBe('bottom-left')
    const link = document.querySelector('[data-tour-anchor="navbar-tool-variants"]')!
    const linkRect = link.getBoundingClientRect()
    const panelRect = panel()!.getBoundingClientRect()
    expect(panelRect.right).toBeLessThan(linkRect.left)
  })

  it('moves to a top corner when the element and an open menu take both bottom corners', async () => {
    await render(<Harness openMenuAtBottomLeft variantsLinkAtBottomRight />)
    await openGuideFromMenu()
    await expect
      .poll(() => panel()?.getAttribute('data-placement'), {timeout: TICK_TIMEOUT})
      .toBe('top-right')
  })

  it('ticks a step when its done signal appears, in any order, and Close and reopen resumes', async () => {
    await render(<Harness />)
    await openGuideFromMenu()
    expect(stepStatus('change-field')).toBe('open')

    // The person keeps working in Studio while the panel is open
    await userEvent.click(page.getByTestId('harness-edit-field'))
    await expect.poll(() => stepStatus('change-field'), {timeout: TICK_TIMEOUT}).toBe('done')
    await expect.element(page.getByTestId('studio-guide-progress')).toHaveTextContent('1 of 8 done')
    expect(window.localStorage.getItem(getGuideProgressKey(GUIDE_ID))).toContain('change-field')

    // Skip moves the current step on
    await userEvent.click(page.getByTestId('studio-guide-skip'))
    expect(stepStatus('meet-definitions')).toBe('skipped')
    expect(
      document
        .querySelector('[data-testid="studio-guide-step-create-definition"]')
        ?.getAttribute('aria-current'),
    ).toBe('step')

    // Close keeps progress; starting the guide again resumes it
    await userEvent.click(page.getByTestId('studio-guide-close'))
    await expect.poll(panel).toBeNull()
    await openGuideFromMenu()
    expect(stepStatus('change-field')).toBe('done')
    expect(stepStatus('meet-definitions')).toBe('skipped')

    // Start over clears it
    await userEvent.click(page.getByTestId('studio-guide-start-over'))
    expect(stepStatus('meet-definitions')).toBe('open')
  })

  it('marks the guide seen once every core step is done', async () => {
    const coreBut = gettingStartedVariantsGuide.steps
      .filter((step) => !step.optional && step.id !== 'change-field')
      .map((step) => step.id)
    writeGuideProgress(GUIDE_ID, {done: coreBut, skipped: [], started: []})
    await render(<Harness />)
    await openGuideFromMenu()
    expect(window.localStorage.getItem(getTourSeenKey(GUIDE_ID))).toBeNull()

    await userEvent.click(page.getByTestId('harness-edit-field'))
    await expect
      .element(page.getByTestId('studio-guide-complete'), {timeout: TICK_TIMEOUT})
      .toBeVisible()
    await expect.element(page.getByTestId('studio-guide-progress')).toHaveTextContent('8 of 8 done')
    expect(window.localStorage.getItem(getTourSeenKey(GUIDE_ID))).not.toBeNull()
    // The optional steps are still offered; the last one is ticked by hand
    expect(stepStatus('practice-copy')).toBe('open')
    expect(stepStatus('add-to-release')).toBe('open')
    await userEvent.click(page.getByTestId('studio-guide-skip'))
    await userEvent.click(page.getByTestId('studio-guide-skip'))
    await userEvent.click(page.getByTestId('studio-guide-mark-done'))
    expect(stepStatus('clean-up')).toBe('done')
  })
})

describe('StudioTourRunner focus', () => {
  beforeEach(resetAll)
  afterEach(resetAll)

  it('keeps Tab inside the tour card and gives focus back when the tour ends', async () => {
    await render(<Harness />)
    // Claims the auto-start, then starts a tour of changes by hand
    await userEvent.click(page.getByTestId('studio-tours-button'))
    await userEvent.click(page.getByTestId('studio-tours-menu-item-variants-document-header'))
    const card = page.getByTestId('studio-tour-card')
    await expect.element(card).toBeVisible()
    await expect.element(page.getByTestId('studio-tour-next')).toHaveFocus()

    for (let i = 0; i < 6; i++) {
      await userEvent.keyboard('{Tab}')
      expect(card.element().contains(document.activeElement)).toBe(true)
    }
    for (let i = 0; i < 6; i++) {
      await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
      expect(card.element().contains(document.activeElement)).toBe(true)
    }

    await userEvent.keyboard('{Escape}')
    await expect
      .poll(() => document.querySelector('[data-testid="studio-tour-overlay"]'))
      .toBeNull()
    // Focus went back to where it was, not to the page body
    expect(document.activeElement).not.toBe(document.body)
    expect(document.activeElement?.isConnected).toBe(true)
  })
})
