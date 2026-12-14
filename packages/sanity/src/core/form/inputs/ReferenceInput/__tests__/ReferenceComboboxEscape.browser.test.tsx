import {type ReactNode, useState} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {Button} from '../../../../../ui-components/button/Button'
import {Dialog} from '../../../../../ui-components/dialog/Dialog'
import {
  ReferenceCombobox,
  type ReferenceComboboxOption,
  type ReferenceComboboxPopoverProps,
} from '../ReferenceCombobox'

const OPTIONS: ReferenceComboboxOption[] = [{value: 'ada'}, {value: 'grace'}, {value: 'katherine'}]

function renderPopover({content, hidden}: ReferenceComboboxPopoverProps): ReactNode {
  return <div data-testid="results">{hidden ? null : content}</div>
}

function Harness() {
  const [open, setOpen] = useState(false)
  return (
    <TestWrapper schemaTypes={[]}>
      <Button text="Open dialog" onClick={() => setOpen(true)} />
      {open && (
        <Dialog header="Edit" id="dialog" onClose={() => setOpen(false)}>
          <ReferenceCombobox
            id="author"
            filterOption={() => true}
            options={OPTIONS}
            placeholder="Search"
            renderOption={(option) => <button type="button">{option.value}</button>}
            renderPopover={renderPopover}
            renderValue={(value) => value}
          />
        </Dialog>
      )}
    </TestWrapper>
  )
}

describe('ReferenceCombobox in a dialog', () => {
  it('takes the Escape press that dismisses its results, and leaves the next one to the dialog', async () => {
    void render(<Harness />)
    const opener = page.getByRole('button', {name: 'Open dialog'})
    await opener.click()

    const input = page.getByRole('combobox')
    await input.click()
    await userEvent.keyboard('gr')
    await expect.element(page.getByRole('option').first()).toBeVisible()

    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('option').first()).not.toBeInTheDocument()
    await expect.element(page.getByRole('dialog')).toBeVisible()
    await expect.element(input).toHaveFocus()

    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
    await expect.element(opener).toHaveFocus()
  })
})
