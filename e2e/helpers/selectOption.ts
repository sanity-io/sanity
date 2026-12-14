import {type Locator} from '@playwright/test'

/**
 * Selects the option with the given accessible name, whether the control is a native `<select>` or
 * an ARIA combobox that opens a listbox.
 *
 * `selectOption` only works on a native `<select>`; a combobox built from ARIA roles has to be
 * opened and its `option` clicked. The listbox is the one the combobox's `aria-controls` names, or
 * else the visible one.
 */
export async function selectOptionByName(combobox: Locator, name: string): Promise<void> {
  const isNativeSelect = await combobox.evaluate((element) => element instanceof HTMLSelectElement)
  if (isNativeSelect) {
    await combobox.selectOption({label: name})
    return
  }

  await combobox.click()
  const page = combobox.page()
  const controls = await combobox.getAttribute('aria-controls')
  const listbox = controls
    ? page.locator(`[id="${controls}"]`)
    : page.getByRole('listbox').filter({visible: true})
  await listbox.getByRole('option', {name, exact: true}).click()
}
