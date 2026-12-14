import {useState} from 'react'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {Dialog} from '../../../../ui-components/dialog/Dialog'
import {ConditionAutocompleteInput} from './ConditionAutocompleteInput'

const OPTIONS = [{value: 'market'}, {value: 'language'}]

function Harness({onClose}: {onClose: () => void}) {
  const [value, setValue] = useState('')
  return (
    <TestWrapper schemaTypes={[]}>
      <Dialog header="Condition" id="condition-dialog" onClose={onClose}>
        <ConditionAutocompleteInput
          ariaLabel="Key"
          onChange={setValue}
          options={OPTIONS}
          placeholder="Key"
          testId="condition-input"
          value={value}
        />
      </Dialog>
    </TestWrapper>
  )
}

describe('ConditionAutocompleteInput in a dialog', () => {
  it('closes the list on the first Escape and the dialog on the second', async () => {
    const onClose = vi.fn()
    await render(<Harness onClose={onClose} />)

    const input = page.getByRole('combobox', {name: 'Key'})
    await expect.element(input).toBeVisible()
    ;(input.element() as HTMLElement).focus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.element(input).toHaveAttribute('aria-expanded', 'true')

    await userEvent.keyboard('{Escape}')
    await expect.element(input).toHaveAttribute('aria-expanded', 'false')
    const dialog = page.getByRole('dialog').element() as HTMLDialogElement
    expect(dialog.open).toBe(true)
    expect(onClose).not.toHaveBeenCalled()

    await userEvent.keyboard('{Escape}')
    await expect.poll(() => onClose.mock.calls.length).toBe(1)
  })
})
