import {useState} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Popover} from '..'
import {LayerProvider} from '../../layer'
import {Menu, MenuItem} from '../../menu'
import {KitProvider} from '../../theme'

/**
 * A menu that scrolls inside the popover (and scrolls to the item it focuses), in a boundary with little room above and below its
 * reference: the popover is as high as the room of the side it is on, so measuring it in place made
 * every side look as if it fitted, or not, depending on the other one.
 */
function Harness(props: {onClick: () => void}) {
  const [boundary, setBoundary] = useState<HTMLElement | null>(null)
  return (
    <KitProvider scheme="light">
      <LayerProvider>
        <div
          data-testid="boundary"
          ref={setBoundary}
          style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 136.5}}
        >
          <Popover
            constrainSize={false}
            content={
              <Menu shouldFocus="first" style={{minWidth: 173}}>
                {['One', 'Two', 'Three', 'Four', 'Archive release'].map((text) => (
                  <MenuItem
                    key={text}
                    onClick={text === 'Archive release' ? props.onClick : undefined}
                    text={text}
                  />
                ))}
              </Menu>
            }
            data-testid="popover"
            fallbackPlacements={['top-end']}
            floatingBoundary={boundary}
            open
            placement="bottom"
            portal
          >
            <button
              data-testid="reference"
              style={{position: 'absolute', left: 32, top: 79.5, width: 25, height: 25}}
              type="button"
            >
              ...
            </button>
          </Popover>
        </div>
      </LayerProvider>
    </KitProvider>
  )
}

describe('Popover whose height depends on the side it is on', () => {
  it('settles on one placement and can be clicked', async () => {
    let clicks = 0
    await render(<Harness onClick={() => (clicks += 1)} />)
    await expect.element(page.getByTestId('popover')).toBeVisible()

    const popup = page.getByTestId('popover').element()
    // Measuring the popover takes its max size off for a moment; once it is placed that stops
    await new Promise((resolve) => setTimeout(resolve, 500))
    let styleWrites = 0
    const observer = new MutationObserver((records) => {
      styleWrites += records.length
    })
    observer.observe(popup, {attributeFilter: ['style'], attributes: true})

    const seen: (string | null)[] = []
    for (let tick = 0; tick < 30; tick += 1) {
      seen.push(page.getByTestId('popover').element().getAttribute('data-placement'))
      await new Promise((resolve) => setTimeout(resolve, 50))
    }
    const changes = seen.filter((placement, index) => index > 0 && placement !== seen[index - 1])
    expect(changes).toHaveLength(0)
    observer.disconnect()
    expect(styleWrites).toBe(0)

    await userEvent.click(page.getByRole('menuitem', {name: 'Archive release'}), {
      timeout: 3000,
    } as never)
    expect(clicks).toBe(1)
  })

  it('keeps a scrolled menu where it is when the popover is measured again', async () => {
    await render(<Harness onClick={() => undefined} />)
    await expect.element(page.getByTestId('popover')).toBeVisible()
    await new Promise((resolve) => setTimeout(resolve, 500))

    const popup = page.getByTestId('popover').element()
    const scroller = [popup, ...popup.querySelectorAll('*')].find(
      (element) => element.scrollHeight > element.clientHeight + 1,
    )
    expect(scroller).toBeDefined()
    scroller!.scrollTop = 20
    const scrollTop = scroller!.scrollTop
    expect(scrollTop).toBeGreaterThan(0)

    // A window resize measures the popover again
    window.dispatchEvent(new Event('resize'))
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    expect(scroller!.scrollTop).toBe(scrollTop)
  })
})
