import '@astryxdesign/core/reset.css'
import '@astryxdesign/core/astryx.css'
import '@fontsource-variable/inter/index.css'

import {Theme} from '@astryxdesign/core/theme'
import {sanityTheme} from '@repo/eval-sanity-theme/astryx/sanity.theme.ts'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Button} from '../button/Button'
import {Menu} from '../menu/Menu'
import {MenuDivider} from '../menu/MenuDivider'
import {MenuGroup} from '../menuGroup/MenuGroup'
import {MenuItem} from '../menuItem/MenuItem'
import {MenuButton} from './MenuButton'

// The unlayered preflight of the `@sanity/ui` stylesheet, which the browser test setup still loads,
// resets the background of every button and so beats Astryx's layered button styles
function dropUnlayeredButtonReset() {
  for (const sheet of document.styleSheets) {
    try {
      for (let index = sheet.cssRules.length - 1; index >= 0; index--) {
        const rule = sheet.cssRules[index]
        if (rule instanceof CSSStyleRule && rule.selectorText.startsWith(':where(button')) {
          sheet.deleteRule(index)
        }
      }
    } catch {
      // A stylesheet from another origin has no readable rules
    }
  }
}

function Harness() {
  return (
    <Theme mode="light" theme={sanityTheme}>
      <MenuButton
        button={<Button mode="ghost" text="Document actions" />}
        id="actions"
        menu={
          <Menu>
            <MenuItem text="Edit" />
            <MenuDivider />
            <MenuGroup text="Export">
              <MenuItem text="As JSON" />
              <MenuItem text="As CSV" />
            </MenuGroup>
            <MenuItem text="Delete" tone="critical" />
          </Menu>
        }
      />
    </Theme>
  )
}

/**
 * The menu opens in an Astryx popover, which shows after the menu mounts: focus has to follow it,
 * and a click in a submenu has to reach the menu that opened it. Neither shows in jsdom.
 */
describe('MenuButton in a browser', () => {
  test('focuses the first row when a key opens the menu, and the button again when Escape closes it', async () => {
    dropUnlayeredButtonReset()
    await render(<Harness />)
    const button = page.getByRole('button', {name: 'Document actions'})

    button.element().focus()
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByRole('menuitem', {name: 'Delete'})).toBeVisible()
    await expect.poll(() => document.activeElement?.textContent).toBe('Edit')

    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('menuitem', {name: 'Delete'})).not.toBeInTheDocument()
    expect(document.activeElement).toBe(button.element())
  })

  test('moves the focus into a submenu, back to its group on Escape, and closes the menu on a click in it', async () => {
    dropUnlayeredButtonReset()
    await render(<Harness />)

    await page.getByRole('button', {name: 'Document actions'}).click()
    await page.getByRole('menuitem', {name: 'Export'}).click()
    await expect.element(page.getByRole('menuitem', {name: 'As JSON'})).toBeVisible()
    await expect
      .poll(() => document.activeElement?.closest('[data-ui="Menu"]'))
      .toBe(page.getByRole('menuitem', {name: 'As JSON'}).element().closest('[data-ui="Menu"]'))

    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('menuitem', {name: 'As JSON'})).not.toBeInTheDocument()
    expect(document.activeElement?.textContent).toBe('Export')

    await userEvent.keyboard('{ArrowRight}')
    await page.getByRole('menuitem', {name: 'As CSV'}).click()
    await expect.element(page.getByRole('menuitem', {name: 'Delete'})).not.toBeInTheDocument()
  })
})
