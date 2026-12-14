import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {Checkbox, Radio, Switch, TextArea, TextInput} from '..'

describe('Checkbox', () => {
  it('reports the new state on a ChangeEvent-shaped object', async () => {
    const onChange = vi.fn()
    render(<Checkbox aria-label="Agree" name="agree" onChange={onChange} />)

    await userEvent.click(screen.getByRole('checkbox', {name: 'Agree'}))

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0]![0].currentTarget).toMatchObject({
      checked: true,
      name: 'agree',
      type: 'checkbox',
    })
  })

  it('follows the controlled checked prop', async () => {
    const onChange = vi.fn()
    const {rerender} = render(<Checkbox aria-label="Agree" checked={false} onChange={onChange} />)
    const checkbox = screen.getByRole('checkbox', {name: 'Agree'})
    expect(checkbox).toHaveAttribute('aria-checked', 'false')

    await userEvent.click(checkbox)
    expect(checkbox).toHaveAttribute('aria-checked', 'false')

    rerender(<Checkbox aria-label="Agree" checked onChange={onChange} />)
    expect(checkbox).toHaveAttribute('aria-checked', 'true')
  })

  it('shows the indeterminate state', () => {
    render(<Checkbox aria-label="Some" indeterminate />)
    expect(screen.getByRole('checkbox', {name: 'Some'})).toHaveAttribute('aria-checked', 'mixed')
  })

  it('does not change while disabled', async () => {
    const onChange = vi.fn()
    render(<Checkbox aria-label="Agree" disabled onChange={onChange} />)
    await userEvent.click(screen.getByRole('checkbox', {name: 'Agree'}))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('toggles from its label with the keyboard', async () => {
    const onChange = vi.fn()
    render(
      <label>
        <Checkbox onChange={onChange} />
        Accept the terms
      </label>,
    )
    await userEvent.tab()
    await userEvent.keyboard(' ')
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0]![0].currentTarget.checked).toBe(true)
  })
})

describe('Switch', () => {
  it('toggles and reports the new state', async () => {
    const onChange = vi.fn()
    render(<Switch aria-label="Notifications" onChange={onChange} />)
    const toggle = screen.getByRole('switch', {name: 'Notifications'})

    await userEvent.click(toggle)

    expect(toggle).toHaveAttribute('aria-checked', 'true')
    expect(onChange.mock.calls[0]![0].currentTarget.checked).toBe(true)
  })

  it('is read only', async () => {
    const onChange = vi.fn()
    render(<Switch aria-label="Notifications" readOnly onChange={onChange} />)
    await userEvent.click(screen.getByRole('switch'))
    expect(onChange).not.toHaveBeenCalled()
  })
})

describe('Radio', () => {
  it('groups by name and moves with the arrow keys like a native radio', async () => {
    const onChange = vi.fn()
    render(
      <>
        <Radio aria-label="One" name="group" value="1" defaultChecked onChange={onChange} />
        <Radio aria-label="Two" name="group" value="2" onChange={onChange} />
      </>,
    )

    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}')

    expect(screen.getByRole('radio', {name: 'Two'})).toBeChecked()
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('reports customValidity on the input', () => {
    render(<Radio aria-label="One" customValidity="Pick one" />)
    const radio = screen.getByRole('radio', {name: 'One'}) as HTMLInputElement
    expect(radio.validationMessage).not.toBe('')
    expect(radio).toHaveAttribute('aria-invalid', 'true')
  })
})

describe('TextInput', () => {
  it('is a native input that keeps the v4 props', async () => {
    const onChange = vi.fn()
    render(<TextInput aria-label="Name" onChange={onChange} placeholder="Name" />)
    const input = screen.getByRole('textbox', {name: 'Name'})

    await userEvent.type(input, 'ab')

    expect(input).toHaveValue('ab')
    expect(onChange).toHaveBeenCalledTimes(2)
    expect(onChange.mock.calls[1]![0].target).toBe(input)
  })

  it('renders the icon, prefix and suffix', () => {
    render(
      <TextInput
        aria-label="Price"
        icon={<span data-testid="icon" />}
        prefix={<span>$</span>}
        suffix={<span>USD</span>}
      />,
    )
    expect(screen.getByTestId('icon')).toBeInTheDocument()
    expect(screen.getByText('$')).toBeInTheDocument()
    expect(screen.getByText('USD')).toBeInTheDocument()
  })

  it('clears with the clear button and calls onClear', async () => {
    const onClear = vi.fn()
    render(
      <TextInput
        aria-label="Search"
        clearButton={{'aria-label': 'Clear'}}
        defaultValue="query"
        onClear={onClear}
      />,
    )

    await userEvent.click(screen.getByRole('button', {name: 'Clear'}))

    expect(onClear).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('textbox', {name: 'Search'})).toHaveValue('')
  })

  it('merges className and style onto the root and passes the rest to the input', () => {
    render(
      <TextInput aria-label="Name" className="custom" data-testid="input" style={{opacity: 0.5}} />,
    )
    const root = screen.getByRole('textbox', {name: 'Name'}).closest('[data-ui="TextInput"]')!
    expect(root).toHaveClass('custom')
    expect(root).toHaveStyle({opacity: '0.5'})
    expect(screen.getByTestId('input').tagName).toBe('INPUT')
  })

  it('forwards ref to the input and marks customValidity as invalid', () => {
    const ref = {current: null as HTMLInputElement | null}
    render(<TextInput aria-label="Name" customValidity="Required" ref={ref} />)
    expect(ref.current).toBeInstanceOf(HTMLInputElement)
    expect(ref.current).toHaveAttribute('aria-invalid', 'true')
  })

  it('does not take input while read only or disabled', async () => {
    render(
      <>
        <TextInput aria-label="Read only" readOnly defaultValue="a" />
        <TextInput aria-label="Disabled" disabled defaultValue="b" />
      </>,
    )
    await userEvent.type(screen.getByRole('textbox', {name: 'Read only'}), 'x')
    expect(screen.getByRole('textbox', {name: 'Read only'})).toHaveValue('a')
    expect(screen.getByRole('textbox', {name: 'Disabled'})).toBeDisabled()
  })
})

describe('TextArea', () => {
  it('is a native textarea with the v4 props', async () => {
    const onChange = vi.fn()
    render(<TextArea aria-label="Notes" onChange={onChange} rows={4} />)
    const textarea = screen.getByRole('textbox', {name: 'Notes'})

    await userEvent.type(textarea, 'hi')

    expect(textarea).toHaveValue('hi')
    expect(textarea).toHaveAttribute('rows', '4')
    expect(onChange).toHaveBeenCalled()
  })
})

describe('read-only toggles', () => {
  it('disables a read-only Checkbox or Switch and marks it, as v4 does', () => {
    render(
      <>
        <Checkbox aria-label="Agree" readOnly />
        <Switch aria-label="Enabled" readOnly />
      </>,
    )
    for (const control of [
      screen.getByRole('checkbox', {name: 'Agree'}),
      screen.getByRole('switch', {name: 'Enabled'}),
    ]) {
      expect(control).toBeDisabled()
      expect(control).toHaveAttribute('data-read-only')
    }
  })
})
