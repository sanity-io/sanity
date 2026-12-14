import {useState} from 'react'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {KitRoot, Menu, MenuItem} from '../..'

function ContextMenuExample(props: {anchor: {x: number; y: number}}) {
  const [open, setOpen] = useState(true)
  const [chosen, setChosen] = useState<string | null>(null)
  return (
    <KitRoot>
      <button type="button" onClick={() => setOpen(true)}>
        Reopen
      </button>
      <output data-testid="chosen">{chosen}</output>
      <Menu
        anchor={props.anchor}
        onOpenChange={setOpen}
        open={open}
        popover={{placement: 'bottom-start'}}
      >
        <MenuItem onClick={() => setChosen('copy')} text="Copy" />
        <MenuItem text="Delete" />
      </Menu>
    </KitRoot>
  )
}

describe('Menu opened by its caller', () => {
  test('opens with its corner at the anchor point', async () => {
    void render(<ContextMenuExample anchor={{x: 300, y: 200}} />)

    const menu = page.getByRole('menu')
    await expect.element(menu).toBeVisible()
    const rect = menu.element().getBoundingClientRect()
    expect(Math.abs(rect.left - 300)).toBeLessThan(8)
    expect(rect.top).toBeGreaterThanOrEqual(200)
    expect(rect.top).toBeLessThan(220)
  })

  test('asks to close when an item is chosen and when Escape is pressed', async () => {
    void render(<ContextMenuExample anchor={{x: 300, y: 200}} />)

    await userEvent.click(page.getByRole('menuitem', {name: 'Copy'}))
    await expect.element(page.getByTestId('chosen')).toHaveTextContent('copy')
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument()

    await userEvent.click(page.getByRole('button', {name: 'Reopen'}))
    await expect.element(page.getByRole('menu')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument()
  })
})
