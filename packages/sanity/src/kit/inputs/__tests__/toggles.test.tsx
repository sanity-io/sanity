import {semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {useState} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {Checkbox, Radio, Switch, TextArea, TextInput} from '..'
import {classesOf} from '../../primitives/__tests__/testUtils'

const resting = stylex.create({
  checkbox: {
    backgroundColor: semantic['--sanity-color-selectable-default-enabled-bg'],
    borderColor: semantic['--sanity-color-selectable-default-enabled-border'],
  },
  surface: {opacity: 0.9},
  switch: {
    backgroundColor: semantic['--sanity-color-selectable-default-enabled-bg'],
    borderColor: semantic['--sanity-color-selectable-default-enabled-border'],
  },
})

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

  it('is disabled and marked while read only, so neither a label press nor an arrow key changes it', async () => {
    const onChange = vi.fn()
    render(
      <>
        <label>
          <Radio defaultChecked name="group" onChange={onChange} readOnly value="1" />
          One
        </label>
        <label>
          <Radio name="group" onChange={onChange} readOnly value="2" />
          Two
        </label>
      </>,
    )
    const [one, two] = screen.getAllByRole('radio') as HTMLInputElement[]
    expect(two).toBeDisabled()
    expect(two).toHaveAttribute('data-read-only')

    await userEvent.click(screen.getByText('Two'))
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}')

    expect(onChange).not.toHaveBeenCalled()
    expect(one).toBeChecked()
    expect(two).not.toBeChecked()
  })

  it('is disabled without the read-only mark while disabled', () => {
    render(<Radio aria-label="One" disabled readOnly />)
    const radio = screen.getByRole('radio', {name: 'One'})
    expect(radio).toBeDisabled()
    expect(radio).not.toHaveAttribute('data-read-only')
  })

  it('lets a caller replace data-ui', () => {
    render(<Radio aria-label="One" data-ui="Mine" />)
    expect(screen.getByRole('radio', {name: 'One'})).toHaveAttribute('data-ui', 'Mine')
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

  it('spreads the clearButton props onto the button, and clears with it', async () => {
    const onClear = vi.fn()
    render(
      <TextInput
        aria-label="Search"
        clearButton={{
          'aria-label': 'Reset search',
          'className': 'mine',
          'title': 'Reset',
        }}
        defaultValue="query"
        onClear={onClear}
      />,
    )
    const button = screen.getByRole('button', {name: 'Reset search'})
    expect(button).toHaveClass('mine')
    expect(button).toHaveAttribute('title', 'Reset')
    expect(button).toHaveAttribute('data-qa', 'clear-button')

    await userEvent.click(button)

    expect(onClear).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('textbox', {name: 'Search'})).toHaveValue('')
  })

  it('contains the clear press: it does not take focus from the input or reach a parent', async () => {
    const onParentClick = vi.fn()
    const onParentMouseDown = vi.fn()
    render(
      <div onClick={onParentClick} onMouseDown={onParentMouseDown}>
        <TextInput aria-label="Search" clearButton defaultValue="query" />
      </div>,
    )
    const input = screen.getByRole('textbox', {name: 'Search'})
    const button = screen.getByRole('button')
    await userEvent.click(input)
    onParentClick.mockClear()
    onParentMouseDown.mockClear()

    await userEvent.pointer({keys: '[MouseLeft>]', target: button})
    expect(onParentMouseDown).not.toHaveBeenCalled()
    expect(input).toHaveFocus()
    await userEvent.pointer({keys: '[/MouseLeft]', target: button})

    expect(onParentClick).not.toHaveBeenCalled()
    expect(input).toHaveFocus()
  })

  it('keeps focus in the input after clearing, so typing goes on, for a controlled caller', async () => {
    const onClear = vi.fn()
    function Search() {
      const [value, setValue] = useState('abc')
      return (
        <TextInput
          aria-label="Search"
          clearButton={value ? {'aria-label': 'Clear search'} : false}
          iconRight={<span data-testid="spinner" />}
          onChange={(event) => setValue(event.currentTarget.value)}
          onClear={() => {
            onClear()
            setValue('')
          }}
          value={value}
        />
      )
    }
    render(<Search />)
    const input = screen.getByRole('textbox', {name: 'Search'})
    // The clear button takes the place of the trailing icon, as in v4
    expect(screen.queryByTestId('spinner')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', {name: 'Clear search'}))

    expect(onClear).toHaveBeenCalledTimes(1)
    expect(input).toHaveValue('')
    expect(input).toHaveFocus()
    expect(screen.queryByRole('button', {name: 'Clear search'})).not.toBeInTheDocument()
    expect(screen.getByTestId('spinner')).toBeInTheDocument()

    await userEvent.keyboard('xy')
    expect(input).toHaveValue('xy')
    expect(screen.getByRole('button', {name: 'Clear search'})).toBeInTheDocument()
  })

  it('renders the clear button icon the caller gives it', () => {
    render(
      <TextInput
        aria-label="Search"
        clearButton={{icon: <span data-testid="reset-icon" />}}
        defaultValue="query"
      />,
    )
    expect(screen.getByTestId('reset-icon')).toBeInTheDocument()
  })

  it('shows iconRight only without a clear button', () => {
    const {rerender} = render(
      <TextInput aria-label="Search" iconRight={<span data-testid="right" />} />,
    )
    expect(screen.getByTestId('right')).toBeInTheDocument()
    rerender(<TextInput aria-label="Search" clearButton iconRight={<span data-testid="right" />} />)
    expect(screen.queryByTestId('right')).not.toBeInTheDocument()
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

  it('puts className and style on the native input, as v4 does, and xstyle on the surface around it', () => {
    render(
      <TextInput
        aria-label="Name"
        className="custom"
        data-testid="input"
        style={{opacity: 0.5}}
        xstyle={resting.surface}
      />,
    )
    const input = screen.getByRole('textbox', {name: 'Name'})
    const root = input.closest('[data-ui="TextInput"]')!
    expect(input).toHaveClass('custom')
    expect(input).toHaveStyle({opacity: '0.5'})
    expect(input).toBe(screen.getByTestId('input'))
    expect(input).toHaveAttribute('data-ui', 'TextInput__input')
    expect(root).not.toHaveClass('custom')
    expect(root.className.split(' ')).toEqual(expect.arrayContaining(classesOf(resting.surface)))
  })

  it('lets a caller replace data-ui on the input', () => {
    render(<TextInput aria-label="Name" data-ui="Mine" />)
    expect(screen.getByRole('textbox', {name: 'Name'})).toHaveAttribute('data-ui', 'Mine')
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

describe('resting styles', () => {
  it('keeps the resting background and border on an unchecked, enabled Checkbox and Switch', () => {
    render(
      <>
        <Checkbox aria-label="Agree" />
        <Switch aria-label="Notify" />
      </>,
    )
    const checkbox = screen.getByRole('checkbox', {name: 'Agree'})
    const toggle = screen.getByRole('switch', {name: 'Notify'})
    expect(checkbox.className.split(' ')).toEqual(
      expect.arrayContaining(classesOf(resting.checkbox)),
    )
    expect(toggle.className.split(' ')).toEqual(expect.arrayContaining(classesOf(resting.switch)))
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

describe('TextInput type', () => {
  it('renders type="text" by default, as v4 does', () => {
    render(<TextInput aria-label="Name" />)
    expect(screen.getByRole('textbox', {name: 'Name'})).toHaveAttribute('type', 'text')
  })
})
