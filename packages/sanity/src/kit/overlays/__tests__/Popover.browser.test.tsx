import * as stylex from '@stylexjs/stylex'
import {useState} from 'react'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {KitRoot, Popover, type PopoverProps} from '../..'

const styles = stylex.create({
  popupOverflow: {overflow: 'hidden'},
  scroller: {position: 'relative'},
})

function popupOf(testId: string): HTMLElement {
  const popup = document.querySelector<HTMLElement>(`[data-testid="${testId}"]`)
  if (!popup) throw new Error(`No popup ${testId}`)
  return popup
}

function wrapperOf(popup: HTMLElement): HTMLElement {
  const wrapper = popup.querySelector<HTMLElement>('[data-ui="Popover__wrapper"]')
  if (!wrapper) throw new Error('The popup has no Popover__wrapper')
  return wrapper
}

function Tall(props: {height: number}) {
  return <div data-testid="tall" style={{flexShrink: 0, height: props.height, width: 120}} />
}

function AnchoredPopover(props: {
  anchorLeft?: number
  anchorTop: number
  popover: Omit<PopoverProps, 'referenceElement'>
}) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  return (
    <KitRoot>
      <div
        data-testid="anchor"
        ref={setAnchor}
        style={{
          background: 'gray',
          height: 24,
          left: props.anchorLeft ?? 200,
          position: 'fixed',
          top: props.anchorTop,
          width: 80,
        }}
      />
      {anchor && <Popover {...props.popover} data-testid="popup" referenceElement={anchor} />}
    </KitRoot>
  )
}

describe('Popover content wrapper', () => {
  test('is the element that scrolls and the offsetParent of its content', async () => {
    function Harness() {
      const [anchor, setAnchor] = useState<HTMLElement | null>(null)
      return (
        <KitRoot>
          <div ref={setAnchor} style={{left: 200, position: 'fixed', top: 40}}>
            anchor
          </div>
          {anchor && (
            <Popover
              constrainSize
              content={<Tall height={window.innerHeight * 2} />}
              data-testid="popup"
              open
              referenceElement={anchor}
              wrapperXstyle={styles.scroller}
            />
          )}
        </KitRoot>
      )
    }
    await render(<Harness />)
    await expect.element(page.getByTestId('tall')).toBeVisible()
    const popup = popupOf('popup')
    const wrapper = wrapperOf(popup)

    expect(getComputedStyle(popup).overflow).not.toBe('auto')
    expect(getComputedStyle(wrapper).overflowY).toBe('auto')
    expect(getComputedStyle(wrapper).position).toBe('relative')
    await expect.poll(() => wrapper.scrollHeight > wrapper.clientHeight).toBe(true)
    expect(popup.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight)

    const tall = page.getByTestId('tall').element() as HTMLElement
    expect(tall.offsetParent).toBe(wrapper)
    wrapper.scrollTop = 120
    expect(wrapper.scrollTop).toBe(120)
    // The offset of the content to its offsetParent is what a change connector subtracts the
    // scroll position from, so it must not move with the scroll
    expect(tall.offsetTop).toBe(0)
  })

  test('xstyle wins over the popup styles the kit sets, and data-ui stays with the caller', async () => {
    await render(
      <KitRoot>
        <Popover
          content={<p>Content</p>}
          data-testid="popup"
          data-ui="versionMenu"
          open
          referenceElement={document.body}
          xstyle={styles.popupOverflow}
        />
      </KitRoot>,
    )
    await expect.element(page.getByText('Content')).toBeVisible()
    const popup = popupOf('popup')
    expect(popup.getAttribute('data-ui')).toBe('versionMenu')
    expect(getComputedStyle(popup).overflow).toBe('hidden')
  })
})

describe('Popover overflow', () => {
  test('moves to the wrapper, so the popup itself never scrolls', async () => {
    await render(
      <KitRoot>
        <Popover
          content={<p>Content</p>}
          data-testid="popup"
          open
          overflow="hidden"
          referenceElement={document.body}
        />
      </KitRoot>,
    )
    await expect.element(page.getByText('Content')).toBeVisible()
    const popup = popupOf('popup')
    expect(getComputedStyle(wrapperOf(popup)).overflowY).toBe('hidden')
    expect(getComputedStyle(popup).overflowY).not.toBe('auto')
  })
})

describe('Popover placement constraints', () => {
  test('a lateral-only fallback list keeps a flyout beside its row near the bottom edge', async () => {
    await render(
      <AnchoredPopover
        anchorLeft={window.innerWidth - 100}
        anchorTop={window.innerHeight - 60}
        popover={{
          content: <Tall height={200} />,
          fallbackPlacements: ['right-end', 'left-start', 'left-end'],
          open: true,
          placement: 'right-start',
        }}
      />,
    )
    await expect.element(page.getByTestId('tall')).toBeVisible()
    const popup = popupOf('popup')
    const anchor = page.getByTestId('anchor').element().getBoundingClientRect()
    // Near the right edge, so it moves to the left of the row, never above or below it
    await expect.poll(() => popup.getAttribute('data-side')).toBe('left')
    const rect = popup.getBoundingClientRect()
    expect(rect.right).toBeLessThanOrEqual(anchor.left)
    expect(rect.top).toBeGreaterThanOrEqual(0)
    expect(rect.bottom).toBeLessThanOrEqual(window.innerHeight)
  })

  test('a lateral-only fallback list keeps a tall flyout beside a row at the bottom, shifted up', async () => {
    await render(
      <AnchoredPopover
        anchorLeft={100}
        anchorTop={window.innerHeight - 40}
        popover={{
          content: <Tall height={300} />,
          fallbackPlacements: ['right-end', 'left-start', 'left-end'],
          open: true,
          placement: 'right-start',
        }}
      />,
    )
    await expect.element(page.getByTestId('tall')).toBeVisible()
    const popup = popupOf('popup')
    const anchor = page.getByTestId('anchor').element().getBoundingClientRect()
    await expect.poll(() => popup.getAttribute('data-side')).toBe('right')
    await expect
      .poll(() => popup.getBoundingClientRect().bottom)
      .toBeLessThanOrEqual(window.innerHeight)
    expect(popup.getBoundingClientRect().left).toBeGreaterThanOrEqual(anchor.right)
  })

  test('floatingBoundary keeps the popup clear of the window space the boundary leaves out', async () => {
    const insetTop = 120
    const insetBottom = 140
    function Harness() {
      const [boundary, setBoundary] = useState<HTMLElement | null>(null)
      const [anchor, setAnchor] = useState<HTMLElement | null>(null)
      return (
        <KitRoot>
          <div
            ref={setBoundary}
            style={{
              bottom: insetBottom,
              left: 0,
              position: 'fixed',
              right: 0,
              top: insetTop,
            }}
          />
          <div
            ref={setAnchor}
            style={{height: 24, left: 200, position: 'fixed', top: insetTop + 8, width: 80}}
          >
            anchor
          </div>
          {boundary && anchor && (
            <Popover
              constrainSize
              content={<Tall height={window.innerHeight * 2} />}
              data-testid="popup"
              floatingBoundary={boundary}
              open
              placement="bottom-start"
              referenceElement={anchor}
            />
          )}
        </KitRoot>
      )
    }
    await render(<Harness />)
    await expect.element(page.getByTestId('tall')).toBeVisible()
    const popup = popupOf('popup')
    await expect
      .poll(() => window.innerHeight - popup.getBoundingClientRect().bottom)
      .toBeGreaterThanOrEqual(insetBottom)
  })

  test('without a floatingBoundary the popup reaches the window edge', async () => {
    await render(
      <AnchoredPopover
        anchorTop={128}
        popover={{
          constrainSize: true,
          content: <Tall height={window.innerHeight * 2} />,
          open: true,
          placement: 'bottom-start',
        }}
      />,
    )
    await expect.element(page.getByTestId('tall')).toBeVisible()
    const popup = popupOf('popup')
    await expect
      .poll(() => window.innerHeight - popup.getBoundingClientRect().bottom)
      .toBeLessThan(40)
  })
})
