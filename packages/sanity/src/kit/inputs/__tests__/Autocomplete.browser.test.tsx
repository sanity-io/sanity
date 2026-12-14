import {useState} from 'react'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Autocomplete, KitRoot} from '../..'

// The field sits 400px above the window's bottom edge: its 320px popup fits below it, unless the
// boundary takes its 140px at the bottom, when the popup has to open above instead
const INSET_TOP = 120
const INSET_BOTTOM = 140
const OPTIONS = Array.from({length: 60}, (_, index) => ({value: `option-${index}`}))

function Harness(props: {withBoundary: boolean}) {
  const [boundary, setBoundary] = useState<HTMLElement | null>(null)
  return (
    <KitRoot>
      <div
        ref={setBoundary}
        style={{bottom: INSET_BOTTOM, left: 0, position: 'fixed', right: 0, top: INSET_TOP}}
      />
      {boundary && (
        <div style={{left: 40, position: 'fixed', top: window.innerHeight - 400, width: 280}}>
          <Autocomplete
            aria-label="Search"
            id="search"
            options={OPTIONS}
            popupBoundary={props.withBoundary ? boundary : undefined}
            popupRef={(node) => {
              if (node) node.dataset.testid = 'popup'
            }}
          />
        </div>
      )}
    </KitRoot>
  )
}

function popupBottomGap() {
  const popup = document.querySelector<HTMLElement>('[data-testid="popup"]')
  if (!popup) throw new Error('No popup')
  return window.innerHeight - popup.getBoundingClientRect().bottom
}

describe('Autocomplete popupBoundary', () => {
  test('keeps the popup clear of the window space the boundary leaves out', async () => {
    await render(<Harness withBoundary />)
    await userEvent.click(page.getByRole('combobox', {name: 'Search'}))
    await userEvent.keyboard('option')
    await expect.element(page.getByRole('option').first()).toBeVisible()

    await expect.poll(popupBottomGap).toBeGreaterThanOrEqual(INSET_BOTTOM)
  })

  test('without a boundary the popup reaches the window edge', async () => {
    await render(<Harness withBoundary={false} />)
    await userEvent.click(page.getByRole('combobox', {name: 'Search'}))
    await userEvent.keyboard('option')
    await expect.element(page.getByRole('option').first()).toBeVisible()

    await expect.poll(popupBottomGap).toBeLessThan(INSET_BOTTOM)
  })
})
