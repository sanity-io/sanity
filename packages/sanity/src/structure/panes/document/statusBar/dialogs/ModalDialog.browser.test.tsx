import {Autocomplete} from '@sanity/ui/autocomplete'
import {useState} from 'react'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {ModalDialog} from './ModalDialog'

const OPTIONS = [{value: 'draft'}, {value: 'review'}, {value: 'published'}]

/** What a plugin's custom action renders: a `@sanity/ui` 4 autocomplete, which portals its list. */
function PluginPicker(props: {label: string}) {
  const [value, setValue] = useState('')
  return (
    <>
      <Autocomplete
        aria-label={props.label}
        id={props.label}
        onChange={setValue}
        options={OPTIONS}
        placeholder="Pick one"
        value={value}
      />
      <output data-testid={`${props.label}-value`}>{value}</output>
    </>
  )
}

function Harness(props: {onClose?: () => void}) {
  return (
    <TestWrapper schemaTypes={[]}>
      <ModalDialog
        dialog={{
          type: 'dialog',
          header: 'Custom action',
          content: <PluginPicker label="content-picker" />,
          footer: <PluginPicker label="footer-picker" />,
          onClose: props.onClose ?? vi.fn(),
        }}
      />
    </TestWrapper>
  )
}

describe('ModalDialog', () => {
  it.each(['content-picker', 'footer-picker'])(
    'opens the portaled list of the %s control inside the modal, for pointer and keyboard',
    async (label) => {
      void render(<Harness />)
      const input = page.getByRole('combobox', {name: label})
      await expect.element(input).toBeVisible()

      // The pointer picks an option: outside the modal the list would be inert and the click lost
      await input.click()
      await userEvent.keyboard('re')
      const listbox = page.getByRole('listbox')
      await expect.element(listbox).toBeVisible()
      const dialog = document.querySelector('dialog[open]')
      expect(dialog?.contains(listbox.element())).toBe(true)
      await page.getByRole('option', {name: 'review'}).click()
      await expect.element(page.getByTestId(`${label}-value`)).toHaveTextContent('review')

      // The keyboard picks the next one
      await input.clear()
      await userEvent.keyboard('p{ArrowDown}{Enter}')
      await expect.element(page.getByTestId(`${label}-value`)).not.toHaveTextContent('review')
      expect(page.getByTestId(`${label}-value`).element().textContent).toBe('published')
      expect(dialog?.contains(document.activeElement)).toBe(true)
    },
  )
})
