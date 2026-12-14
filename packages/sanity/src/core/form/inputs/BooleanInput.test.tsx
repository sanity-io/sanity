import {defineField, type FormNodeValidation} from '@sanity/types'
import {screen, waitFor} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {useState} from 'react'
import {describe, expect, it} from 'vitest'

import {renderBooleanInput} from '../../../../test/form/renderBooleanInput'
import {type BooleanInputProps} from '../types/inputProps'
import {BooleanInput} from './BooleanInput'

const defs = {
  booleanTest: defineField({
    name: 'booleanTest',
    title: 'Switch',
    type: 'boolean',
  }),

  booleanCheckbox: defineField({
    name: 'booleanCheckbox',
    title: 'Checkbox',
    type: 'boolean',
    options: {layout: 'checkbox'},
  }),

  booleanReadOnly: defineField({
    name: 'booleanReadOnly',
    title: 'Read-only',
    type: 'boolean',
    readOnly: true,
  }),

  readOnlyCallback: defineField({
    name: 'readOnlyCallback',
    title: 'Boolean with callback',
    type: 'boolean',
    readOnly: () => false,
  }),

  readOnlyWithDocument: defineField({
    name: 'readOnlyWithDocument',
    title: 'Boolean read-only with document',
    type: 'boolean',
    readOnly: (context) => context.document?.title === 'Hello world',
  }),

  booleanHidden: {
    name: 'booleanHidden',
    title: 'Hidden',
    type: 'boolean',
    hidden: true,
  },

  hiddenCallback: {
    name: 'hiddenCallback',
    title: 'Boolean with callback',
    type: 'boolean',
    hidden: () => false,
  },

  hiddenWithDocument: {
    name: 'hiddenWithDocument',
    title: 'Boolean hidden with document',
    type: 'boolean',
    hidden: ({document}: any) => document.title === 'Hello world',
  },
}

it('renders the boolean input field', async () => {
  const {result} = await renderBooleanInput({
    fieldDefinition: defs.booleanTest,
    render: (inputProps) => <BooleanInput {...inputProps} />,
  })

  const input = result.container.querySelector('input[id="booleanTest"]')
  expect(input).toBeDefined()
  expect(input).toHaveAttribute('type', 'checkbox')
})

describe('Unset, false and true', () => {
  it('draws a switch with no value as mixed, and not as off', async () => {
    const {result} = await renderBooleanInput({
      fieldDefinition: defs.booleanTest,
      render: (inputProps) => <BooleanInput {...inputProps} value={undefined} />,
    })

    const input = result.container.querySelector<HTMLInputElement>('input[id="booleanTest"]')!
    expect(input).toBePartiallyChecked()
    expect(input.indeterminate).toBe(true)
  })

  it('draws a switch that is false as off', async () => {
    const {result} = await renderBooleanInput({
      fieldDefinition: defs.booleanTest,
      render: (inputProps) => <BooleanInput {...inputProps} value={false} />,
    })

    const input = result.container.querySelector<HTMLInputElement>('input[id="booleanTest"]')!
    expect(input).not.toBeChecked()
    expect(input).not.toBePartiallyChecked()
    expect(input.indeterminate).toBe(false)
  })

  it('draws a switch that is true as on', async () => {
    const {result} = await renderBooleanInput({
      fieldDefinition: defs.booleanTest,
      render: (inputProps) => <BooleanInput {...inputProps} value />,
    })

    const input = result.container.querySelector<HTMLInputElement>('input[id="booleanTest"]')!
    expect(input).toBeChecked()
    expect(input).not.toBePartiallyChecked()
    expect(input.indeterminate).toBe(false)
  })

  it('draws a checkbox with no value as mixed, false as off and true as on', async () => {
    const unset = await renderBooleanInput({
      fieldDefinition: defs.booleanCheckbox,
      render: (inputProps) => <BooleanInput {...inputProps} value={undefined} />,
    })
    expect(
      unset.result.container.querySelector('input[id="booleanCheckbox"]'),
    ).toBePartiallyChecked()
    unset.result.unmount()

    const off = await renderBooleanInput({
      fieldDefinition: defs.booleanCheckbox,
      render: (inputProps) => <BooleanInput {...inputProps} value={false} />,
    })
    const offInput = off.result.container.querySelector('input[id="booleanCheckbox"]')
    expect(offInput).not.toBeChecked()
    expect(offInput).not.toBePartiallyChecked()
    off.result.unmount()

    const on = await renderBooleanInput({
      fieldDefinition: defs.booleanCheckbox,
      render: (inputProps) => <BooleanInput {...inputProps} value />,
    })
    const onInput = on.result.container.querySelector('input[id="booleanCheckbox"]')
    expect(onInput).toBeChecked()
    expect(onInput).not.toBePartiallyChecked()
  })

  it('leaves the mixed state once the switch is turned on, and returns to it when unset', async () => {
    function Controlled(props: {inputProps: BooleanInputProps}) {
      const [value, setValue] = useState<boolean | undefined>(undefined)
      return (
        <>
          <button onClick={() => setValue(undefined)} type="button">
            Unset
          </button>
          <BooleanInput
            {...props.inputProps}
            elementProps={{
              ...props.inputProps.elementProps,
              onChange: (event) => {
                if (event.currentTarget instanceof HTMLInputElement) {
                  setValue(event.currentTarget.checked)
                }
              },
            }}
            value={value}
          />
        </>
      )
    }
    const {result} = await renderBooleanInput({
      fieldDefinition: defs.booleanTest,
      render: (inputProps) => <Controlled inputProps={inputProps} />,
    })

    const input = result.container.querySelector<HTMLInputElement>('input[id="booleanTest"]')!
    expect(input).toBePartiallyChecked()
    await userEvent.click(input)
    expect(input).toBeChecked()
    expect(input).not.toBePartiallyChecked()
    await userEvent.click(screen.getByRole('button', {name: 'Unset'}))
    expect(input).toBePartiallyChecked()
  })
})

describe('Mouse accessibility', () => {
  it('emits onFocus when clicked', async () => {
    const {onFocus, result} = await renderBooleanInput({
      fieldDefinition: defs.booleanTest,
      render: (inputProps) => <BooleanInput {...inputProps} />,
    })
    const input = result.container.querySelector('input[id="booleanTest"]')
    await userEvent.click(input!)
    expect(onFocus).toHaveBeenCalled()
  })

  it('emits onChange when clicked', async () => {
    const {onChange, result} = await renderBooleanInput({
      fieldDefinition: defs.booleanTest,
      render: (inputProps) => <BooleanInput {...inputProps} />,
    })

    const input = result.container.querySelector('input[id="booleanTest"]')
    await userEvent.click(input!)
    expect(onChange).toHaveBeenCalled()
  })
})

describe('Keyboard accessibility', () => {
  it('emits onFocus when tabbing to input', async () => {
    const {onFocus, result} = await renderBooleanInput({
      fieldDefinition: defs.booleanTest,
      render: (inputProps) => <BooleanInput {...inputProps} />,
    })

    const input = result.container.querySelector('input[id="booleanTest"]')
    await userEvent.tab()
    expect(input).toHaveFocus()
    expect(onFocus).toHaveBeenCalled()
  })

  it('emits onChange when pressing enter', async () => {
    const {onChange, result} = await renderBooleanInput({
      fieldDefinition: defs.booleanTest,
      render: (inputProps) => <BooleanInput {...inputProps} />,
    })

    const input = result.container.querySelector('input[id="booleanTest"]')
    await userEvent.click(input!)
    await waitFor(() => {
      expect(onChange).toHaveBeenCalled()
    })
  })

  it('emits onBlur when navigating away from field', async () => {
    const {onBlur, result} = await renderBooleanInput({
      fieldDefinition: defs.booleanTest,
      render: (inputProps) => <BooleanInput {...inputProps} />,
    })

    const input = result.container.querySelector('input[id="booleanTest"]')
    await userEvent.tab()
    await userEvent.tab()
    expect(input).not.toHaveFocus()

    expect(onBlur).toHaveBeenCalled()
  })
})

describe('Layout options', () => {
  it('renders a switch (default)', async () => {
    const {result} = await renderBooleanInput({
      fieldDefinition: defs.booleanTest,
      render: (inputProps) => <BooleanInput {...inputProps} />,
    })

    const input = result.container.querySelector('input[id="booleanTest"][data-ui="Switch"]')
    expect(input).toBeDefined()
  })

  it('renders a checkbox', async () => {
    const {result} = await renderBooleanInput({
      fieldDefinition: defs.booleanTest,
      render: (inputProps) => <BooleanInput {...inputProps} />,
    })

    const input = result.container.querySelector('input[id="booleanTest"][data-ui="Checkbox"]')
    expect(input).toBeDefined()
  })
})

describe('readOnly property', () => {
  it('makes field read-only', async () => {
    const {onChange, result} = await renderBooleanInput({
      fieldDefinition: defs.booleanReadOnly,
      render: (inputProps) => <BooleanInput {...inputProps} readOnly />,
    })

    const input = result.container.querySelector('input[id="booleanReadOnly"]')
    expect(input).toBeDisabled()

    // Mouse event
    await userEvent.click(input!)
    // expect(input).toHaveFocus()
    expect(onChange).not.toHaveBeenCalled()

    // Keyboard event
    await userEvent.tab()
    expect(input).not.toHaveFocus()
  })

  it('renders a tooltip on the switch', async () => {
    const {container} = await renderBooleanInput({
      fieldDefinition: defs.booleanReadOnly,
      render: (inputProps) => <BooleanInput {...inputProps} readOnly />,
    })

    const input = container.querySelector('input[id="booleanReadOnly"]')
    await userEvent.hover(input!)

    await screen.findByText('Disabled')
  })

  it('does not make field read-only with callback', async () => {
    const {onChange, result} = await renderBooleanInput({
      fieldDefinition: defs.readOnlyCallback,
      render: (inputProps) => <BooleanInput {...inputProps} />,
    })

    const input = result.container.querySelector('input[id="readOnlyCallback"]')
    expect(input).not.toBeDisabled()

    // Mouse event
    await userEvent.click(input!)
    expect(onChange).toHaveBeenCalled()

    // Keyboard event
    await userEvent.tab({shift: true})
    await userEvent.tab()
    await userEvent.keyboard('{space}')
    expect(onChange).toHaveBeenCalled()
  })

  it.skip('makes field read-only based on value in document', async () => {
    const {onChange, result} = await renderBooleanInput({
      fieldDefinition: defs.readOnlyWithDocument,
      props: {documentValue: {title: 'Hello, world'}},
      render: (inputProps) => <BooleanInput {...inputProps} />,
    })

    const input = result.container.querySelector('input[id="readOnlyWithDocument"]')
    expect(input).toBeDisabled()

    // Mouse event
    await userEvent.click(input!)
    expect(onChange).not.toHaveBeenCalled()

    // Keyboard event
    await userEvent.tab()
    expect(input).not.toHaveFocus()
  })
})

describe('Validation', () => {
  it('applies critical tone when there are validation errors', async () => {
    const errorValidation: FormNodeValidation[] = [
      {level: 'error', message: 'This field is required', path: []},
    ]

    const {result} = await renderBooleanInput({
      fieldDefinition: defs.booleanTest,
      render: (inputProps) => <BooleanInput {...inputProps} validation={errorValidation} />,
    })

    const card = result.container.querySelector('[data-testid="boolean-input"]')
    expect(card?.className).toContain('sui-tone-critical')
  })

  it('does not apply critical tone when there are no validation errors', async () => {
    const {result} = await renderBooleanInput({
      fieldDefinition: defs.booleanTest,
      render: (inputProps) => <BooleanInput {...inputProps} />,
    })

    const card = result.container.querySelector('[data-testid="boolean-input"]')
    expect(card?.className ?? '').not.toContain('sui-tone-critical')
  })
})
