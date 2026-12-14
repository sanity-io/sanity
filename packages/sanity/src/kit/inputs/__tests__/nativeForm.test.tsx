import {render, screen, within} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {useState} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {Autocomplete, Checkbox, Select, Switch, TextArea, TextInput} from '..'

/** The UI SDK list, apart from the native options of the hidden `<select>` beside it. */
function popup() {
  return within(screen.getByRole('listbox', {hidden: true}))
}

function formData(form: HTMLFormElement): Array<[string, string]> {
  return [...new FormData(form)].map(([key, value]) => [key, String(value)])
}

describe('Select as a native select', () => {
  it('submits its first option by default and the chosen one after', async () => {
    const {container} = render(
      <form>
        <Select aria-label="Fruit" name="fruit">
          <option value="apple">Apple</option>
          <option value="pear">Pear</option>
        </Select>
      </form>,
    )
    const form = container.querySelector('form')!
    expect(screen.getByRole('combobox', {name: 'Fruit'})).toHaveTextContent('Apple')
    expect(formData(form)).toEqual([['fruit', 'apple']])

    await userEvent.click(screen.getByRole('combobox', {name: 'Fruit'}))
    await userEvent.click(popup().getByRole('option', {hidden: true, name: 'Pear'}))

    expect(formData(form)).toEqual([['fruit', 'pear']])
  })

  it('takes muted as a style prop, not a DOM attribute', () => {
    render(
      <Select aria-label="Fruit" muted>
        <option value="apple">Apple</option>
      </Select>,
    )
    const trigger = screen.getByRole('combobox', {name: 'Fruit'})
    expect(trigger).toHaveTextContent('Apple')
    expect(trigger).not.toHaveAttribute('muted')
  })

  it('skips a disabled first option for the default, like a native select', () => {
    const {container} = render(
      <form>
        <Select aria-label="Fruit" name="fruit">
          <option disabled value="">
            Pick one
          </option>
          <option value="apple">Apple</option>
        </Select>
      </form>,
    )
    expect(formData(container.querySelector('form')!)).toEqual([['fruit', 'apple']])
  })

  it('takes numeric value and defaultValue', async () => {
    const onChange = vi.fn()
    const months = ['January', 'February', 'March']
    function Months() {
      const [month, setMonth] = useState(1)
      return (
        <Select
          aria-label="Month"
          onChange={(event) => {
            onChange(event.currentTarget.value)
            setMonth(Number(event.currentTarget.value))
          }}
          value={month}
        >
          {months.map((name, index) => (
            <option key={name} value={index}>
              {name}
            </option>
          ))}
        </Select>
      )
    }
    render(<Months />)
    const trigger = screen.getByRole('combobox', {name: 'Month'})
    expect(trigger).toHaveTextContent('February')

    await userEvent.click(trigger)
    await userEvent.click(popup().getByRole('option', {hidden: true, name: 'March'}))

    expect(onChange).toHaveBeenCalledWith('2')
    expect(trigger).toHaveTextContent('March')

    render(
      <Select aria-label="Default" defaultValue={2}>
        {months.map((name, index) => (
          <option key={name} value={index}>
            {name}
          </option>
        ))}
      </Select>,
    )
    expect(screen.getByRole('combobox', {name: 'Default'})).toHaveTextContent('March')
  })

  it('reports a native select as the event target', async () => {
    const onChange = vi.fn()
    render(
      <Select aria-label="Fruit" name="fruit" onChange={onChange}>
        <option value="apple">Apple</option>
        <option value="pear">Pear</option>
      </Select>,
    )
    await userEvent.click(screen.getByRole('combobox', {name: 'Fruit'}))
    await userEvent.click(popup().getByRole('option', {hidden: true, name: 'Pear'}))

    const event = onChange.mock.calls[0]![0]
    expect(event.currentTarget).toBeInstanceOf(HTMLSelectElement)
    expect(event.target).toBe(event.currentTarget)
    expect(event.currentTarget.value).toBe('pear')
    expect(event.currentTarget.name).toBe('fruit')
  })

  it('keeps showing the controlled value when the caller refuses the change', async () => {
    render(
      <Select aria-label="Fruit" name="fruit" onChange={() => {}} value="apple">
        <option value="apple">Apple</option>
        <option value="pear">Pear</option>
      </Select>,
    )
    const trigger = screen.getByRole('combobox', {name: 'Fruit'})
    await userEvent.click(trigger)
    await userEvent.click(popup().getByRole('option', {hidden: true, name: 'Pear'}))

    expect(trigger).toHaveTextContent('Apple')
    expect(document.querySelector('select')!.value).toBe('apple')
  })

  it('returns to its default on a form reset', async () => {
    const {container} = render(
      <form>
        <Select aria-label="Fruit" defaultValue="pear" name="fruit">
          <option value="apple">Apple</option>
          <option value="pear">Pear</option>
        </Select>
        <button type="reset">Reset</button>
      </form>,
    )
    await userEvent.click(screen.getByRole('combobox', {name: 'Fruit'}))
    await userEvent.click(popup().getByRole('option', {hidden: true, name: 'Apple'}))
    expect(formData(container.querySelector('form')!)).toEqual([['fruit', 'apple']])

    await userEvent.click(screen.getByRole('button', {name: 'Reset'}))

    expect(screen.getByRole('combobox', {name: 'Fruit'})).toHaveTextContent('Pear')
    expect(formData(container.querySelector('form')!)).toEqual([['fruit', 'pear']])
  })

  it('sets and clears custom validity on the native select', () => {
    const {rerender} = render(
      <form>
        <Select aria-label="Fruit" customValidity="Pick a fruit" name="fruit">
          <option value="apple">Apple</option>
        </Select>
      </form>,
    )
    const select = document.querySelector('select')!
    expect(select.validity.customError).toBe(true)
    expect(select.validationMessage).toBe('Pick a fruit')

    rerender(
      <form>
        <Select aria-label="Fruit" customValidity="" name="fruit">
          <option value="apple">Apple</option>
        </Select>
      </form>,
    )
    expect(select.validity.valid).toBe(true)
  })

  it('blocks a form while required and empty', () => {
    const {container} = render(
      <form>
        <Select aria-label="Fruit" name="fruit" required>
          <option value="">None</option>
          <option value="apple">Apple</option>
        </Select>
      </form>,
    )
    expect(container.querySelector('form')!.checkValidity()).toBe(false)
  })

  it('disables the native select while read-only, as v4 does: no validity, no form entry, out of the tab order', () => {
    const {container} = render(
      <form>
        <Select aria-label="Fruit" name="fruit" readOnly required>
          <option value="">None</option>
          <option value="apple">Apple</option>
        </Select>
        <input aria-label="After" />
      </form>,
    )
    const form = container.querySelector('form')!
    const select = container.querySelector('select')!
    const trigger = screen.getByRole('combobox', {name: 'Fruit'})

    expect(select).toBeDisabled()
    expect(select).toHaveAttribute('tabindex', '-1')
    expect(form.checkValidity()).toBe(true)
    expect(formData(form)).toEqual([])
    expect(trigger).toHaveAttribute('data-readonly')
  })

  it('submits and validates again once it is no longer read-only', () => {
    const options = (
      <>
        <option value="">None</option>
        <option value="apple">Apple</option>
      </>
    )
    const {container, rerender} = render(
      <form>
        <Select aria-label="Fruit" name="fruit" readOnly required>
          {options}
        </Select>
      </form>,
    )
    const form = container.querySelector('form')!
    expect(form.checkValidity()).toBe(true)

    rerender(
      <form>
        <Select aria-label="Fruit" name="fruit" required>
          {options}
        </Select>
      </form>,
    )
    expect(container.querySelector('select')).toBeEnabled()
    expect(form.checkValidity()).toBe(false)
    expect(formData(form)).toEqual([['fruit', '']])
  })

  it('lets a caller replace data-ui on the trigger', () => {
    render(
      <Select aria-label="Fruit" data-ui="Mine">
        <option value="apple">Apple</option>
      </Select>,
    )
    expect(screen.getByRole('combobox', {name: 'Fruit'})).toHaveAttribute('data-ui', 'Mine')
  })

  it('leaves no editable text control behind while read-only', () => {
    const editableText =
      'input:not([type="hidden"], [readonly], [disabled]), textarea:not([readonly], [disabled]), [contenteditable="true"]'
    const options = <option value="apple">Apple</option>
    const {container, rerender} = render(
      <Select aria-label="Fruit" readOnly>
        {options}
      </Select>,
    )
    expect(container.querySelectorAll(editableText)).toHaveLength(0)
    expect(container.querySelector('textarea')).toHaveAttribute('readonly')

    rerender(<Select aria-label="Fruit">{options}</Select>)
    expect(container.querySelector('textarea')).not.toHaveAttribute('readonly')

    rerender(
      <Select aria-label="Fruit" readOnly>
        {options}
      </Select>,
    )
    expect(container.querySelectorAll(editableText)).toHaveLength(0)
  })
})

describe('Checkbox as a native checkbox', () => {
  it('reports the toggled checked on the hidden native input', async () => {
    const onChange = vi.fn()
    render(<Checkbox aria-label="Agree" name="agree" onChange={onChange} value="yes" />)

    await userEvent.click(screen.getByRole('checkbox', {name: 'Agree'}))

    const event = onChange.mock.calls[0]![0]
    expect(event.currentTarget).toBeInstanceOf(HTMLInputElement)
    expect(event.currentTarget).toMatchObject({
      checked: true,
      name: 'agree',
      type: 'checkbox',
      value: 'yes',
    })
    expect(event.target).toBe(event.currentTarget)
  })

  it('shows indeterminate while checked is the prop, and a click emits the toggled value', async () => {
    const seen: boolean[] = []
    const onChange = (event: {currentTarget: {checked: boolean}}) =>
      seen.push(event.currentTarget.checked)
    function Mixed(props: {checked: boolean}) {
      return (
        <Checkbox aria-label="Some" checked={props.checked} indeterminate onChange={onChange} />
      )
    }
    const {rerender} = render(<Mixed checked={false} />)
    const checkbox = screen.getByRole('checkbox', {name: 'Some'})
    const input = document.querySelector<HTMLInputElement>('input[type=checkbox]')!
    expect(checkbox).toHaveAttribute('aria-checked', 'mixed')
    expect(input.checked).toBe(false)
    expect(input.indeterminate).toBe(true)

    await userEvent.click(checkbox)
    expect(seen).toEqual([true])
    expect(checkbox).toHaveAttribute('aria-checked', 'mixed')

    rerender(<Mixed checked />)
    expect(input.checked).toBe(true)
    expect(input.indeterminate).toBe(true)

    await userEvent.click(checkbox)
    expect(seen).toEqual([true, false])
  })

  it('stays mixed until the caller clears indeterminate', async () => {
    function Parent() {
      const [mixed, setMixed] = useState(true)
      return <Checkbox aria-label="All" indeterminate={mixed} onChange={() => setMixed(false)} />
    }
    render(<Parent />)
    const checkbox = screen.getByRole('checkbox', {name: 'All'})
    expect(checkbox).toHaveAttribute('aria-checked', 'mixed')
    await userEvent.click(checkbox)
    expect(checkbox).toHaveAttribute('aria-checked', 'true')
  })

  it('reports the same value on a controlled checkbox that refuses the change', async () => {
    const seen: boolean[] = []
    render(
      <Checkbox
        aria-label="Agree"
        checked={false}
        onChange={(event) => seen.push(event.currentTarget.checked)}
      />,
    )
    const checkbox = screen.getByRole('checkbox', {name: 'Agree'})
    await userEvent.click(checkbox)
    await userEvent.click(checkbox)

    expect(seen).toEqual([true, true])
    expect(document.querySelector<HTMLInputElement>('input[type=checkbox]')!.checked).toBe(false)
  })

  it('sets and clears custom validity on the native input', () => {
    const {rerender} = render(<Checkbox aria-label="Agree" customValidity="Required" />)
    const input = document.querySelector<HTMLInputElement>('input[type=checkbox]')!
    expect(input.validationMessage).toBe('Required')
    expect(input.validity.customError).toBe(true)

    rerender(<Checkbox aria-label="Agree" customValidity="" />)
    expect(input.validity.valid).toBe(true)
  })

  it('submits its name and value while checked', async () => {
    const {container} = render(
      <form>
        <Checkbox aria-label="Agree" name="agree" value="yes" />
      </form>,
    )
    const form = container.querySelector('form')!
    expect(formData(form)).toEqual([])
    await userEvent.click(screen.getByRole('checkbox', {name: 'Agree'}))
    expect(formData(form)).toEqual([['agree', 'yes']])
  })
})

describe('Switch as a native checkbox', () => {
  it('reports the toggled checked on the hidden native input', async () => {
    const onChange = vi.fn()
    render(<Switch aria-label="Notify" name="notify" onChange={onChange} />)
    await userEvent.click(screen.getByRole('switch', {name: 'Notify'}))

    const event = onChange.mock.calls[0]![0]
    expect(event.currentTarget).toBeInstanceOf(HTMLInputElement)
    expect(event.currentTarget).toMatchObject({checked: true, name: 'notify'})
  })

  it('keeps checked as the prop while indeterminate', async () => {
    const seen: boolean[] = []
    render(
      <Switch
        aria-label="Notify"
        checked
        indeterminate
        onChange={(event) => seen.push(event.currentTarget.checked)}
      />,
    )
    const toggle = screen.getByRole('switch', {name: 'Notify'})
    expect(toggle).toHaveAttribute('aria-checked', 'true')
    expect(toggle).toHaveAttribute('data-indeterminate')

    await userEvent.click(toggle)
    expect(seen).toEqual([false])
  })
})

describe('text inputs set custom validity on the native control', () => {
  it('TextInput', () => {
    const {rerender} = render(<TextInput aria-label="Name" customValidity="Too short" />)
    const input = screen.getByRole('textbox', {name: 'Name'}) as HTMLInputElement
    expect(input.validationMessage).toBe('Too short')

    rerender(<TextInput aria-label="Name" customValidity="" />)
    expect(input.validity.valid).toBe(true)
  })

  it('TextArea', () => {
    const {rerender} = render(<TextArea aria-label="Notes" customValidity="Too short" />)
    const textarea = screen.getByRole('textbox', {name: 'Notes'}) as HTMLTextAreaElement
    expect(textarea.validationMessage).toBe('Too short')

    rerender(<TextArea aria-label="Notes" customValidity="" />)
    expect(textarea.validity.valid).toBe(true)
  })

  it('Autocomplete', () => {
    const {rerender} = render(
      <Autocomplete aria-label="Type" customValidity="Required" id="type" options={[]} />,
    )
    const input = screen.getByRole('combobox', {name: 'Type'}) as HTMLInputElement
    expect(input.validationMessage).toBe('Required')

    rerender(<Autocomplete aria-label="Type" customValidity="" id="type" options={[]} />)
    expect(input.validity.valid).toBe(true)
  })

  it('TextInput keeps the caller ref', () => {
    const ref = {current: null as HTMLInputElement | null}
    render(<TextInput aria-label="Name" customValidity="Bad" ref={ref} />)
    expect(ref.current).toBe(screen.getByRole('textbox'))
  })
})
