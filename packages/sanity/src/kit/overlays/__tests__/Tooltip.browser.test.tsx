import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Button, KitRoot, Tooltip} from '../..'

function Stage() {
  return (
    <KitRoot>
      <Tooltip content="Close menu" delay={0} placement="bottom">
        <Button data-testid="trigger" text="Close" />
      </Tooltip>
      <div data-testid="elsewhere" style={{height: 40, marginTop: 200, width: 200}} />
    </KitRoot>
  )
}

const visibleTooltips = () =>
  Array.from(document.querySelectorAll<HTMLElement>('[data-ui="Tooltip"]')).filter(
    (element) => element.checkVisibility() && getComputedStyle(element).visibility !== 'hidden',
  )

describe('a tooltip opened by keyboard focus, as in v4', () => {
  test('opens on focus-visible, and stays open while the pointer is over the trigger', async () => {
    await render(<Stage />)
    await userEvent.keyboard('{Tab}')
    await expect.poll(() => visibleTooltips().length).toBe(1)

    await userEvent.hover(page.getByTestId('trigger'))
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(visibleTooltips()).toHaveLength(1)
  })

  test('closes when the pointer moves anywhere else, though the trigger keeps focus', async () => {
    await render(<Stage />)
    await userEvent.keyboard('{Tab}')
    await expect.poll(() => visibleTooltips().length).toBe(1)

    await userEvent.hover(page.getByTestId('elsewhere'))
    await expect.poll(() => visibleTooltips().length).toBe(0)
    expect(document.activeElement).toBe(page.getByTestId('trigger').element())
  })

  test('closes for a focus that code moved to the trigger once the pointer moves', async () => {
    await render(<Stage />)
    ;(page.getByTestId('trigger').element() as HTMLElement).focus({focusVisible: true})
    await expect.poll(() => visibleTooltips().length).toBe(1)

    await userEvent.hover(page.getByTestId('elsewhere'))
    await expect.poll(() => visibleTooltips().length).toBe(0)
  })
})
