import {configure} from '@chromatic-com/vitest'
import {Button} from '@sanity/ui'
import {Flex} from 'ui5'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {Menu} from '../../menu/Menu'
import {MenuItem} from '../../menuItem/MenuItem'
import {MenuButton} from '../MenuButton'
import {menuOverflowScroller} from '../menuOverflow.css'
import {useMenuOverflow} from '../useMenuOverflow'

// Scrolling and focus are asserted, not compared visually
configure({disableAutoSnapshot: true})

const ROWS = Array.from({length: 30}, (_, index) => `Row ${index + 1}`)

function OverflowMenu() {
  const {scrollerRef, onOpen} = useMenuOverflow()
  return (
    <MenuButton
      button={<Button text="Open" />}
      id="overflow-menu"
      onOpen={onOpen}
      menu={
        <Menu padding={1}>
          <Flex
            className={menuOverflowScroller}
            data-testid="scroller"
            flexDirection="column"
            overflowY="auto"
            ref={scrollerRef}
          >
            <Flex flexDirection="column" flexShrink={0} gap={1}>
              {ROWS.map((row) => (
                <MenuItem key={row} text={row} />
              ))}
            </Flex>
          </Flex>
        </Menu>
      }
      popover={{portal: true}}
    />
  )
}

async function openMenu() {
  void render(
    <TestWrapper schemaTypes={[]}>
      <OverflowMenu />
    </TestWrapper>,
  )
  await userEvent.click(page.getByRole('button', {name: 'Open'}))
  const scroller = page.getByTestId('scroller')
  await expect.element(scroller).toBeVisible()
  return scroller.element() as HTMLElement
}

/** The row cut by the bottom edge of the list: the one a pointer resting there is over. */
function rowCutAtBottom(scroller: HTMLElement): HTMLElement {
  const bottom = scroller.getBoundingClientRect().bottom
  const row = [...scroller.querySelectorAll<HTMLElement>('[data-ui="MenuItem"]')].find((item) => {
    const rect = item.getBoundingClientRect()
    return rect.top < bottom - 4 && rect.bottom > bottom
  })
  if (!row) throw new Error('no row is cut by the bottom edge')
  return row
}

describe('useMenuOverflow', () => {
  it('keeps the list where it is when the menu focuses the row under the pointer', async () => {
    const scroller = await openMenu()
    scroller.scrollTop = 37
    await expect.poll(() => scroller.scrollTop).toBe(37)

    // What the browser sends when a scroll stops with a still pointer over a row it cut
    const row = rowCutAtBottom(scroller)
    row.dispatchEvent(new MouseEvent('mouseover', {bubbles: true}))

    await expect.poll(() => document.activeElement).toBe(row)
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    expect(scroller.scrollTop).toBe(37)
  })

  it('keeps the list where it is when the pointer has moved on before the row takes the focus', async () => {
    const scroller = await openMenu()
    scroller.scrollTop = 37
    await expect.poll(() => scroller.scrollTop).toBe(37)

    // The menu focuses a row a frame after the pointer enters it: by then the pointer is on the
    // gap below it
    const row = rowCutAtBottom(scroller)
    row.dispatchEvent(new MouseEvent('mouseover', {bubbles: true}))
    row.parentElement!.dispatchEvent(new MouseEvent('mouseover', {bubbles: true}))

    await expect.poll(() => document.activeElement).toBe(row)
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    expect(scroller.scrollTop).toBe(37)
  })

  it('still scrolls to the row the keyboard moves to', async () => {
    const scroller = await openMenu()
    const row = rowCutAtBottom(scroller)
    row.dispatchEvent(new MouseEvent('mouseover', {bubbles: true}))
    await expect.poll(() => document.activeElement).toBe(row)

    await userEvent.keyboard('{End}')
    await expect.poll(() => scroller.scrollTop).toBe(scroller.scrollHeight - scroller.clientHeight)

    await userEvent.keyboard('{Home}')
    await expect.poll(() => scroller.scrollTop).toBe(0)
  })
})
