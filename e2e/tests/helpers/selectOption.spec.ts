import {expect} from '@playwright/test'

import {selectOptionByName} from '../../helpers/selectOption'
import {test} from '../../studio-test'

const ARIA_COMBOBOX = `
  <button type="button" role="combobox" aria-expanded="false" aria-controls="months">March</button>
  <ul id="months" role="listbox" hidden>
    <li role="option" aria-selected="false">January</li>
    <li role="option" aria-selected="false">January (next year)</li>
    <li role="option" aria-selected="true">March</li>
  </ul>
  <script>
    const combobox = document.querySelector('[role="combobox"]')
    const listbox = document.getElementById('months')
    combobox.addEventListener('click', () => {
      listbox.hidden = false
      combobox.setAttribute('aria-expanded', 'true')
    })
    for (const option of listbox.querySelectorAll('[role="option"]')) {
      option.addEventListener('click', () => {
        for (const other of listbox.querySelectorAll('[role="option"]')) {
          other.setAttribute('aria-selected', String(other === option))
        }
        combobox.textContent = option.textContent
        listbox.hidden = true
        combobox.setAttribute('aria-expanded', 'false')
      })
    }
  </script>
`

test.describe('selectOptionByName', () => {
  test('selects by label in a native select', async ({page}) => {
    await page.setContent(
      `<select><option value="0">January</option><option value="2" selected>March</option></select>`,
    )
    const select = page.getByRole('combobox')
    await selectOptionByName(select, 'January')
    await expect(select).toHaveValue('0')
  })

  test('opens an ARIA combobox and clicks the option with that exact name', async ({page}) => {
    await page.setContent(ARIA_COMBOBOX)
    const combobox = page.getByRole('combobox')
    await selectOptionByName(combobox, 'January')
    await expect(combobox).toHaveText('January')
    await expect(
      page.getByRole('option', {name: 'January', exact: true, includeHidden: true}),
    ).toHaveAttribute('aria-selected', 'true')
  })
})
