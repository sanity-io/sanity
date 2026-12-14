import {configure} from '@chromatic-com/vitest'
import {DocumentIcon} from '@sanity/icons/Document'
import {useState} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {expectStable} from '../../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {BoundaryElementProvider} from '../../../../../ui-components/boundaryElement/BoundaryElementProvider'
import {CreateVariantPicker, TrimmedGlyph} from '../CreateVariantPicker'

// The open menu is a measurement, not a visual state worth archiving.
configure({disableAutoSnapshot: true})

const toOption = (text: string) => ({
  key: text,
  text,
  icon: DocumentIcon,
  // What the select shows once the option is chosen
  selectIcon: <DocumentIcon />,
})

const OPTIONS = ['German', 'Swedish', 'Norwegian'].map(toOption)

/** Enough options to fill the list to its whole-row cap and scroll. */
const MANY_OPTIONS = Array.from({length: 20}, (_, index) => toOption(`Option ${index + 1}`))

function PickerHarness({options = OPTIONS}: {options?: typeof OPTIONS}) {
  const [value, setValue] = useState<string | undefined>()
  return (
    <TestWrapper schemaTypes={[]}>
      {/* The page, not the short test pane, bounds the popover, so it opens at its full height */}
      <BoundaryElementProvider element={document.documentElement}>
        <div style={{width: 320}}>
          <CreateVariantPicker
            disabled={false}
            emptyIcon={null}
            label="Release"
            onChange={setValue}
            options={options}
            testId="picker"
            value={options.find((option) => option.key === value)}
          />
        </div>
      </BoundaryElementProvider>
    </TestWrapper>
  )
}

describe('CreateVariantPicker menu', () => {
  it('puts the first row 8px below the search field, 8px from the sides, the last 8px from the bottom', async () => {
    void render(<PickerHarness />)
    const field = page.getByTestId('picker-field')
    await expect.element(field).toBeVisible()
    await field.getByRole('button').click()
    const menu = page.getByTestId('picker')
    await expect.element(menu).toBeVisible()

    const geometry = () => {
      const menuElement = menu.element()
      const input = menuElement.querySelector('input')
      const search = input?.closest('[data-ui="TextInput"]') ?? input
      if (!search) throw new Error('search field not found')
      const rows = [...menuElement.querySelectorAll('[data-ui-menu-item]')]
      const first = rows[0].getBoundingClientRect()
      const last = rows[rows.length - 1]
      const box = menuElement.getBoundingClientRect()
      // The column inside the scroller that holds every row; its padding and the menu's own make
      // the space under the last row
      let column: Element | null = last
      while (column?.parentElement && getComputedStyle(column.parentElement).overflowY !== 'auto') {
        column = column.parentElement
      }
      if (!column) throw new Error('row column not found')
      return {
        searchGap: first.top - search.getBoundingClientRect().bottom,
        left: first.left - box.left,
        right: box.right - first.right,
        below:
          column.getBoundingClientRect().bottom -
          last.getBoundingClientRect().bottom +
          parseFloat(getComputedStyle(menuElement).paddingBottom),
      }
    }
    await expectStable(() => JSON.stringify(geometry()))

    const {searchGap, left, right, below} = geometry()
    expect(Math.abs(searchGap - 8)).toBeLessThanOrEqual(1)
    expect(Math.abs(left - 8)).toBeLessThanOrEqual(1)
    expect(Math.abs(right - 8)).toBeLessThanOrEqual(1)
    expect(Math.abs(below - 8)).toBeLessThanOrEqual(1)
  })
})

describe('CreateVariantPicker menu: reopening a scrolled list', () => {
  const menu = () => page.getByTestId('picker').element() as HTMLElement
  const list = () =>
    [...menu().querySelectorAll<HTMLElement>('*')].find(
      (element) => getComputedStyle(element).overflowY === 'auto',
    )!

  function geometry() {
    const field = menu().querySelector('[data-ui="TextInput"]')!.getBoundingClientRect()
    const box = list().getBoundingClientRect()
    const rows = [...list().querySelectorAll('[data-ui-menu-item]')].map((row) =>
      row.getBoundingClientRect(),
    )
    const visible = rows.filter((row) => row.bottom > box.top + 0.5 && row.top < box.bottom - 0.5)
    const lastVisible = visible[visible.length - 1]
    return {
      fieldBottom: field.bottom,
      firstVisibleTop: visible[0].top,
      lastVisibleTop: lastVisible.top,
      lastVisibleBottom: lastVisible.bottom,
      lastVisibleHeight: lastVisible.height,
      listBottom: box.bottom,
    }
  }

  /** Waits past the opening animation, after which the list is fitted for the last time. */
  async function open() {
    await page.getByTestId('picker-field').getByRole('button').click()
    await expect.element(page.getByTestId('picker')).toBeVisible()
    await new Promise((resolve) => setTimeout(resolve, 400))
    await expectStable(() => `${list().scrollTop}|${JSON.stringify(geometry())}`)
  }

  async function close() {
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByTestId('picker')).not.toBeVisible()
  }

  /** Leaves the list scrolled so a row is cut in half at its top. */
  function scrollToHalfRow() {
    const row = list().querySelector('[data-ui-menu-item]')!.getBoundingClientRect()
    list().scrollTop = row.height * 3 + row.height / 2
  }

  /** The first row starts below the search field, and the list ends part way through a row: it scrolls. */
  function expectCutRow() {
    const {fieldBottom, firstVisibleTop, lastVisibleBottom, listBottom} = geometry()
    expect(firstVisibleTop).toBeGreaterThanOrEqual(fieldBottom)
    expect(lastVisibleBottom).toBeGreaterThan(listBottom + 1)
  }

  it('reopens at the top with nothing selected, with a cut row showing the list scrolls', async () => {
    void render(<PickerHarness options={MANY_OPTIONS} />)
    await open()
    scrollToHalfRow()
    await close()
    await open()

    expect(list().scrollTop).toBe(0)
    expectCutRow()
  })

  it('reopens with the last option, when selected, whole inside the list', async () => {
    void render(<PickerHarness options={MANY_OPTIONS} />)
    await open()
    list().scrollTop = list().scrollHeight
    await page.getByRole('menuitemradio', {name: 'Option 20'}).click()
    await expect.element(page.getByTestId('picker')).not.toBeVisible()
    await open()
    scrollToHalfRow()
    await close()
    await open()

    const selected = page
      .getByRole('menuitemradio', {name: 'Option 20'})
      .element()
      .getBoundingClientRect()
    const box = list().getBoundingClientRect()
    expect(selected.top).toBeGreaterThanOrEqual(box.top - 1)
    expect(selected.bottom).toBeLessThanOrEqual(box.bottom + 1)
  })
})

describe('TrimmedGlyph', () => {
  /** The left and right edges of the ink the icon paints. */
  function ink(box: Element) {
    const rects = [...box.querySelectorAll('path, circle, rect, ellipse, polygon')]
      .map((shape) => shape.getBoundingClientRect())
      .filter((rect) => rect.width > 0)
    return {
      left: Math.min(...rects.map((rect) => rect.left)),
      right: Math.max(...rects.map((rect) => rect.right)),
    }
  }

  it('starts the ink at its box’s left edge, and is as wide as the ink', async () => {
    void render(
      <TestWrapper schemaTypes={[]}>
        <div data-testid="glyph-row" style={{display: 'flex'}}>
          <TrimmedGlyph>
            <DocumentIcon />
          </TrimmedGlyph>
        </div>
      </TestWrapper>,
    )
    const row = page.getByTestId('glyph-row')
    await expect.element(row).toBeVisible()
    const box = row.element().firstElementChild!
    await expectStable(() => JSON.stringify(box.getBoundingClientRect()))

    const {left, right} = ink(box)
    const rect = box.getBoundingClientRect()
    expect(Math.abs(left - rect.left)).toBeLessThanOrEqual(0.5)
    expect(Math.abs(right - left - rect.width)).toBeLessThanOrEqual(0.5)
  })
})
