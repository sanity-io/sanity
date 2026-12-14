import {Theme} from '@astryxdesign/core/theme'
import {sanityTheme} from '@repo/eval-sanity-theme/astryx/sanity.theme.ts'
import {useState} from 'react'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'

import {Popover, type PopoverProps} from './Popover'

const BOUNDARY_HEIGHT = 300

function Harness(props: {
  anchorTop: number
  contentHeight: number
  fallbackPlacements?: PopoverProps['fallbackPlacements']
  placement?: PopoverProps['placement']
}) {
  const [boundary, setBoundary] = useState<HTMLDivElement | null>(null)
  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null)
  return (
    <Theme mode="light" theme={sanityTheme}>
      <div style={{padding: 40}}>
        {/* The sticky chrome of a pane sits above and below the region popovers may use */}
        <div data-testid="chrome-top" style={{height: 60, background: 'lightgray'}} />
        <div
          data-testid="boundary"
          ref={setBoundary}
          style={{height: BOUNDARY_HEIGHT, overflow: 'auto', width: 400}}
        >
          <div style={{height: 1200, position: 'relative'}}>
            <div
              data-testid="anchor"
              ref={setAnchor}
              style={{height: 32, position: 'absolute', top: props.anchorTop, width: 200}}
            >
              Field
            </div>
          </div>
        </div>
        <div data-testid="chrome-bottom" style={{height: 60, background: 'lightgray'}} />
      </div>
      <Popover
        content={<div data-testid="content" style={{height: props.contentHeight, width: 200}} />}
        fallbackPlacements={props.fallbackPlacements}
        floatingBoundary={boundary}
        open
        placement={props.placement ?? 'bottom'}
        referenceBoundary={boundary}
        referenceElement={anchor}
      />
    </Theme>
  )
}

function popoverElement(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[data-ui="Popover"]')
}

function isShown(element: HTMLElement | null): boolean {
  return Boolean(element?.closest('[popover]')?.matches(':popover-open'))
}

function rectOf(testId: string): DOMRect {
  const element = document.querySelector(`[data-testid="${testId}"]`)
  if (!element) throw new Error(`No element with test id ${testId}`)
  return element.getBoundingClientRect()
}

describe('Popover boundaries', () => {
  test('takes the fallback placement that fits inside the floating boundary', async () => {
    void render(
      <Harness
        anchorTop={200}
        contentHeight={150}
        fallbackPlacements={['top']}
        placement="bottom"
      />,
    )
    await expect.poll(() => isShown(popoverElement())).toBe(true)
    const boundary = rectOf('boundary')
    const anchor = rectOf('anchor')

    // Below the anchor there is no room for the content inside the boundary, above there is
    await expect
      .poll(() => popoverElement()?.getBoundingClientRect().bottom)
      .toBeLessThanOrEqual(anchor.top + 1)
    const popover = popoverElement()!.getBoundingClientRect()
    expect(popover.top).toBeGreaterThanOrEqual(boundary.top - 1)
    expect(popover.height).toBeGreaterThanOrEqual(150)
  })

  test('caps content taller than the room to the boundary, so it never covers the pane chrome', async () => {
    void render(<Harness anchorTop={120} contentHeight={900} fallbackPlacements={['top']} />)
    await expect.poll(() => isShown(popoverElement())).toBe(true)
    const boundary = rectOf('boundary')
    const chromeTop = rectOf('chrome-top')
    const chromeBottom = rectOf('chrome-bottom')

    await expect
      .poll(() => popoverElement()?.getBoundingClientRect().height)
      .toBeLessThanOrEqual(BOUNDARY_HEIGHT)
    const popover = popoverElement()!.getBoundingClientRect()
    expect(popover.top).toBeGreaterThanOrEqual(boundary.top - 1)
    expect(popover.bottom).toBeLessThanOrEqual(boundary.bottom + 1)
    expect(popover.top).toBeGreaterThanOrEqual(chromeTop.bottom - 1)
    expect(popover.bottom).toBeLessThanOrEqual(chromeBottom.top + 1)
    expect(popoverElement()!.scrollHeight).toBeGreaterThan(popoverElement()!.clientHeight)
  })

  test('hides while its anchor is scrolled out of the reference boundary', async () => {
    void render(<Harness anchorTop={100} contentHeight={80} />)
    await expect.poll(() => isShown(popoverElement())).toBe(true)

    const boundary = document.querySelector<HTMLElement>('[data-testid="boundary"]')!
    boundary.scrollTop = 800
    await expect.poll(() => isShown(popoverElement())).toBe(false)

    boundary.scrollTop = 0
    await expect.poll(() => isShown(popoverElement())).toBe(true)
  })
})
