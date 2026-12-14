import {AddIcon} from '@sanity/icons/Add'
import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {describe, expect, test, vi} from 'vitest'

import {
  Button,
  Checkbox,
  IconButton,
  PressArea,
  Radio,
  Select,
  Switch,
  TextArea,
  TextInput,
} from '../index'

describe('Button', () => {
  test('renders the v4 markup with its mode and tone as data attributes', () => {
    render(<Button text="Save" mode="ghost" tone="critical" />)
    const button = screen.getByRole('button', {name: 'Save'})

    expect(button).toHaveAttribute('data-ui', 'Button')
    expect(button).toHaveAttribute('data-mode', 'ghost')
    expect(button).toHaveAttribute('data-tone', 'critical')
    expect(button).toHaveAttribute('data-disabled', 'false')
    expect(button).toHaveAttribute('type', 'button')
    expect(button.querySelector('[data-ui="Text"]')).toHaveTextContent('Save')
  })

  test('calls onClick, and not when disabled', async () => {
    const onClick = vi.fn()
    const {rerender} = render(<Button text="Go" onClick={onClick} />)
    await userEvent.click(screen.getByRole('button', {name: 'Go'}))
    expect(onClick).toHaveBeenCalledTimes(1)

    rerender(<Button text="Go" onClick={onClick} disabled />)
    const button = screen.getByRole('button', {name: 'Go'})
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('data-disabled', 'true')
    await userEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  test('marks a selected button', () => {
    const {rerender} = render(<Button text="Tab" />)
    expect(screen.getByRole('button')).not.toHaveAttribute('data-selected')
    rerender(<Button text="Tab" selected />)
    expect(screen.getByRole('button')).toHaveAttribute('data-selected', '')
  })

  test('shows a spinner over a loading button and disables it', () => {
    render(<Button text="Save" loading />)
    const button = screen.getByRole('button')

    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button.querySelector('[data-ui="ButtonLoading"] [data-ui="Spinner"]')).not.toBeNull()
  })

  test('keeps the spinner of a loading button decorative: the button already says it is busy', () => {
    render(<Button text="Save" loading />)
    const spinner = screen.getByRole('button').querySelector('[data-ui="Spinner"]')!

    expect(spinner).toHaveAttribute('aria-hidden', 'true')
    expect(spinner).not.toHaveAttribute('role')
    expect(spinner).not.toHaveAttribute('aria-label')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  test('renders as a link with `as`, keeping the href and no button type', () => {
    render(<Button as="a" href="/docs" text="Docs" target="_blank" rel="noreferrer" />)
    const link = screen.getByRole('link', {name: 'Docs'})

    expect(link).toHaveAttribute('href', '/docs')
    expect(link).toHaveAttribute('data-as', 'a')
    expect(link).not.toHaveAttribute('type')
  })

  test.each([
    ['disabled', {disabled: true}],
    ['loading', {loading: true}],
  ] as const)('a link that is %s neither calls onClick nor navigates', async (_name, state) => {
    const onClick = vi.fn()
    const defaultPrevented: boolean[] = []
    const record = (event: Event) => defaultPrevented.push(event.defaultPrevented)
    document.addEventListener('click', record)
    render(<Button as="a" href="/docs" onClick={onClick} text="Docs" {...state} />)
    const link = screen.getByRole('link')

    expect(link).toHaveAttribute('aria-disabled', 'true')
    expect(link).not.toHaveAttribute('disabled')
    await userEvent.click(link)
    link.focus()
    await userEvent.keyboard('{Enter}')
    document.removeEventListener('click', record)

    expect(onClick).not.toHaveBeenCalled()
    expect(defaultPrevented.length).toBeGreaterThan(0)
    expect(defaultPrevented.every(Boolean)).toBe(true)
  })

  test('an enabled link keeps its onClick and its default action', async () => {
    const onClick = vi.fn()
    render(<Button as="a" href="#docs" onClick={onClick} text="Docs" />)
    const link = screen.getByRole('link', {name: 'Docs'})

    expect(link).not.toHaveAttribute('aria-disabled')
    await userEvent.click(link)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onClick.mock.calls[0][0].defaultPrevented).toBe(false)
  })

  test('renders an icon component and an icon element on both sides', () => {
    render(<Button icon={AddIcon} iconRight={<svg data-testid="right" />} aria-label="Add" />)
    const button = screen.getByRole('button', {name: 'Add'})

    expect(button.querySelector('[data-sanity-icon]')).not.toBeNull()
    expect(screen.getByTestId('right')).toBeInTheDocument()
  })

  test('maps the ui5 level and tone onto mode and tone', () => {
    const {rerender} = render(<Button text="A" level="secondary" tone="critical" />)
    expect(screen.getByRole('button')).toHaveAttribute('data-mode', 'ghost')
    expect(screen.getByRole('button')).toHaveAttribute('data-tone', 'critical')

    rerender(<Button text="A" level="tertiary" tone="neutral" iconStart={AddIcon} />)
    expect(screen.getByRole('button')).toHaveAttribute('data-mode', 'bleed')
    expect(screen.getByRole('button')).toHaveAttribute('data-tone', 'default')
    expect(screen.getByRole('button').querySelector('[data-sanity-icon]')).not.toBeNull()

    rerender(<Button text="A" level="primary" pressed />)
    expect(screen.getByRole('button')).toHaveAttribute('data-mode', 'default')
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
  })

  test('styles `selected` only: `pressed` and `aria-pressed` are not a look, as in v4', () => {
    const {rerender} = render(<Button text="A" selected />)
    expect(screen.getByRole('button')).toHaveAttribute('data-selected', '')

    rerender(<Button text="A" pressed />)
    expect(screen.getByRole('button')).not.toHaveAttribute('data-selected')

    rerender(<Button text="A" aria-pressed />)
    expect(screen.getByRole('button')).not.toHaveAttribute('data-selected')

    rerender(<Button text="A" pressed selected={false} />)
    expect(screen.getByRole('button')).not.toHaveAttribute('data-selected')
  })

  test('merges className and style and forwards ref and arbitrary props', () => {
    const ref = {current: null as HTMLButtonElement | null}
    render(
      <Button
        text="X"
        className="custom"
        style={{marginTop: 3}}
        ref={ref}
        data-testid="x"
        aria-expanded
      />,
    )
    const button = screen.getByTestId('x')

    expect(ref.current).toBe(button)
    expect(button).toHaveClass('custom')
    expect(button.style.marginTop).toBe('3px')
    expect(button).toHaveAttribute('aria-expanded', 'true')
  })

  test('submits a form with type="submit"', async () => {
    const onSubmit = vi.fn((event: {preventDefault: () => void}) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Button text="Send" type="submit" />
      </form>,
    )
    await userEvent.click(screen.getByRole('button', {name: 'Send'}))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })
})

describe('IconButton', () => {
  test('renders an icon only button with the ui5 level', async () => {
    const onClick = vi.fn()
    render(<IconButton icon={AddIcon} aria-label="Add item" level="tertiary" onClick={onClick} />)
    const button = screen.getByRole('button', {name: 'Add item'})

    expect(button).toHaveAttribute('data-ui', 'IconButton')
    expect(button).toHaveAttribute('data-mode', 'bleed')
    expect(button.querySelector('[data-sanity-icon]')).not.toBeNull()
    await userEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  test('defaults to the primary level and can render a link', () => {
    render(<IconButton as="a" href="/x" icon={AddIcon} aria-label="Open" />)
    const link = screen.getByRole('link', {name: 'Open'})

    expect(link).toHaveAttribute('data-mode', 'default')
    expect(link).toHaveAttribute('href', '/x')
  })
})

describe('PressArea', () => {
  test('is a button that fires onClick and renders its children', async () => {
    const onClick = vi.fn()
    render(
      <PressArea onClick={onClick} aria-label="Title" type="button">
        <span>Document title</span>
      </PressArea>,
    )
    const area = screen.getByRole('button', {name: 'Title'})

    expect(area).toHaveAttribute('data-ui', 'PressArea')
    expect(area).toHaveTextContent('Document title')
    await userEvent.click(area)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  test('renders another element with `as`', () => {
    render(
      <PressArea as="a" href="/doc">
        Open
      </PressArea>,
    )
    expect(screen.getByRole('link', {name: 'Open'})).toHaveAttribute('data-ui', 'PressArea')
  })
})

describe('TextInput', () => {
  test('is a native input: onChange receives the event, ref is the input', async () => {
    const onChange = vi.fn(
      (event: React.ChangeEvent<HTMLInputElement>) => event.currentTarget.value,
    )
    const ref = {current: null as HTMLInputElement | null}
    render(<TextInput aria-label="Name" ref={ref} onChange={onChange} placeholder="Name" />)
    const input = screen.getByRole('textbox', {name: 'Name'})

    expect(ref.current).toBe(input)
    expect(input).toHaveAttribute('data-ui', 'TextInput__input')
    expect(input.closest('[data-ui="TextInput"]')).not.toBeNull()
    await userEvent.type(input, 'ab')
    expect(onChange).toHaveBeenCalledTimes(2)
    expect(onChange.mock.results.map((r) => r.value)).toEqual(['a', 'ab'])
  })

  test('passes native props to the input and keeps the value controlled', () => {
    render(
      <TextInput
        aria-label="Amount"
        type="number"
        step="any"
        inputMode="decimal"
        value="1.5"
        readOnly
        id="amount"
        onChange={() => {}}
      />,
    )
    const input = screen.getByLabelText('Amount')

    expect(input).toHaveAttribute('type', 'number')
    expect(input).toHaveAttribute('step', 'any')
    expect(input).toHaveAttribute('inputmode', 'decimal')
    expect(input).toHaveAttribute('id', 'amount')
    expect(input).toHaveValue(1.5)
    expect(input).toHaveAttribute('readonly')
  })

  test('sets the custom validity message and clears it', () => {
    const {rerender} = render(<TextInput aria-label="Title" customValidity="Too short" />)
    const input = screen.getByLabelText<HTMLInputElement>('Title')

    expect(input.validity.customError).toBe(true)
    expect(input.validationMessage).toBe('Too short')
    expect(input.matches(':invalid')).toBe(true)

    rerender(<TextInput aria-label="Title" customValidity="" />)
    expect(input.validity.customError).toBe(false)
    expect(input.matches(':invalid')).toBe(false)
  })

  test('shows a clear button that clears and focuses the input', async () => {
    const onClear = vi.fn()
    render(
      <TextInput
        aria-label="Search"
        value="abc"
        onChange={() => {}}
        clearButton
        onClear={onClear}
      />,
    )

    await userEvent.click(screen.getByRole('button', {name: 'Clear'}))
    expect(onClear).toHaveBeenCalledTimes(1)
    expect(screen.getByLabelText('Search')).toHaveFocus()
  })

  test('hides the clear button when disabled or read-only', () => {
    const {rerender} = render(<TextInput aria-label="Search" clearButton disabled />)
    expect(screen.queryByRole('button', {name: 'Clear'})).toBeNull()
    rerender(<TextInput aria-label="Search" clearButton readOnly />)
    expect(screen.queryByRole('button', {name: 'Clear'})).toBeNull()
  })

  test('renders icons, a prefix and a suffix, and the border data attribute', () => {
    const {rerender} = render(
      <TextInput
        aria-label="Url"
        icon={AddIcon}
        iconRight={<svg data-testid="right" />}
        prefix={<span>https://</span>}
        suffix={<span>.com</span>}
      />,
    )
    const root = screen.getByLabelText('Url').closest('[data-ui="TextInput"]') as HTMLElement
    const presentation = root.querySelector('[data-ui="TextInput__presentation"]')

    expect(presentation).toHaveAttribute('data-border')
    expect(presentation?.querySelector('[data-sanity-icon]')).not.toBeNull()
    expect(screen.getByTestId('right')).toBeInTheDocument()
    expect(root).toHaveTextContent('https://')
    expect(root).toHaveTextContent('.com')

    rerender(<TextInput aria-label="Url" border={false} __unstable_disableFocusRing />)
    const bare = screen.getByLabelText('Url').closest('[data-ui="TextInput"]') as HTMLElement
    const bareView = bare.querySelector('[data-ui="TextInput__presentation"]')
    expect(bareView).not.toHaveAttribute('data-border')
    expect(bareView).toHaveAttribute('data-no-focus-ring')
  })

  test('puts className on the input like v4', () => {
    render(<TextInput aria-label="Name" className="custom" />)
    expect(screen.getByLabelText('Name')).toHaveClass('custom')
  })
})

describe('TextArea', () => {
  test('is a native textarea with onChange, rows and customValidity', async () => {
    const onChange = vi.fn(
      (event: React.ChangeEvent<HTMLTextAreaElement>) => event.currentTarget.value,
    )
    const ref = {current: null as HTMLTextAreaElement | null}
    render(
      <TextArea aria-label="Note" rows={4} ref={ref} onChange={onChange} customValidity="Bad" />,
    )
    const area = screen.getByRole<HTMLTextAreaElement>('textbox', {name: 'Note'})

    expect(ref.current).toBe(area)
    expect(area.tagName).toBe('TEXTAREA')
    expect(area).toHaveAttribute('rows', '4')
    expect(area).toHaveAttribute('data-ui', 'TextArea__input')
    expect(area.validity.customError).toBe(true)
    await userEvent.type(area, 'hi')
    expect(onChange.mock.results.map((r) => r.value)).toEqual(['h', 'hi'])
  })
})

describe('Select', () => {
  test('is a native select that reports the chosen value', async () => {
    const onChange = vi.fn(
      (event: React.ChangeEvent<HTMLSelectElement>) => event.currentTarget.value,
    )
    render(
      <Select aria-label="Severity" onChange={onChange} defaultValue="low">
        <option value="low">Low</option>
        <option value="high">High</option>
      </Select>,
    )
    const select = screen.getByRole('combobox', {name: 'Severity'})

    expect(select.parentElement).toHaveAttribute('data-ui', 'Select')
    await userEvent.selectOptions(select, 'high')
    expect(onChange.mock.results.map((r) => r.value)).toEqual(['high'])
  })

  test('a read-only select is disabled and marked', () => {
    const {rerender} = render(
      <Select aria-label="Severity" readOnly>
        <option>Low</option>
      </Select>,
    )
    expect(screen.getByLabelText('Severity')).toBeDisabled()
    expect(screen.getByLabelText('Severity')).toHaveAttribute('data-read-only')

    rerender(
      <Select aria-label="Severity" readOnly disabled>
        <option>Low</option>
      </Select>,
    )
    expect(screen.getByLabelText('Severity')).not.toHaveAttribute('data-read-only')
  })

  test('applies the custom validity', () => {
    render(
      <Select aria-label="Severity" customValidity="Pick one">
        <option>Low</option>
      </Select>,
    )
    expect(screen.getByLabelText<HTMLSelectElement>('Severity').validationMessage).toBe('Pick one')
  })
})

describe('Checkbox', () => {
  test('reports the checked state through the change event', async () => {
    const onChange = vi.fn(
      (event: React.ChangeEvent<HTMLInputElement>) => event.currentTarget.checked,
    )
    render(<Checkbox aria-label="Agree" onChange={onChange} />)
    const checkbox = screen.getByRole('checkbox', {name: 'Agree'})

    expect(checkbox.closest('[data-ui="Checkbox"]')).not.toBeNull()
    expect(checkbox).toHaveAttribute('data-ui', 'Checkbox__input')
    await userEvent.click(checkbox)
    await userEvent.click(checkbox)
    expect(onChange.mock.results.map((r) => r.value)).toEqual([true, false])
  })

  test('sets indeterminate on the element and follows the prop', () => {
    const {rerender} = render(<Checkbox aria-label="All" indeterminate />)
    const checkbox = screen.getByRole<HTMLInputElement>('checkbox', {name: /All/})

    expect(checkbox.indeterminate).toBe(true)
    expect(checkbox).toHaveAttribute('data-indeterminate')
    rerender(<Checkbox aria-label="All" indeterminate={false} />)
    expect(checkbox.indeterminate).toBe(false)
  })

  test('a read-only checkbox is disabled and marked, an invalid one flagged', () => {
    const {rerender} = render(<Checkbox aria-label="Locked" readOnly checked onChange={() => {}} />)
    const checkbox = screen.getByRole('checkbox', {name: 'Locked'})
    expect(checkbox).toBeDisabled()
    expect(checkbox).toHaveAttribute('data-read-only')

    rerender(<Checkbox aria-label="Locked" checked customValidity="Required" onChange={() => {}} />)
    expect(screen.getByRole('checkbox', {name: 'Locked'})).toHaveAttribute('data-error')
    expect(screen.getByRole<HTMLInputElement>('checkbox').validationMessage).toBe('Required')
  })
})

describe('Radio', () => {
  test('selects one option of a group and reports it', async () => {
    const onChange = vi.fn(
      (event: React.ChangeEvent<HTMLInputElement>) => event.currentTarget.value,
    )
    render(
      <>
        <Radio aria-label="One" name="group" value="1" onChange={onChange} />
        <Radio aria-label="Two" name="group" value="2" onChange={onChange} customValidity="Bad" />
      </>,
    )
    await userEvent.click(screen.getByRole('radio', {name: 'Two'}))

    expect(onChange.mock.results.map((r) => r.value)).toEqual(['2'])
    expect(screen.getByRole('radio', {name: 'Two'})).toBeChecked()
    expect(screen.getByRole('radio', {name: 'Two'})).toHaveAttribute('data-error')
    expect(screen.getByRole('radio', {name: 'One'}).closest('[data-ui="Radio"]')).not.toBeNull()
  })
})

describe('Switch', () => {
  test('reports the checked state through the change event', async () => {
    const onChange = vi.fn(
      (event: React.ChangeEvent<HTMLInputElement>) => event.currentTarget.checked,
    )
    render(<Switch aria-label="Enabled" onChange={onChange} />)
    const toggle = screen.getByRole('checkbox', {name: 'Enabled'})

    expect(toggle.closest('[data-ui="Switch"]')).not.toBeNull()
    await userEvent.click(toggle)
    expect(onChange.mock.results.map((r) => r.value)).toEqual([true])
    expect(toggle).toBeChecked()
  })

  test('an indeterminate switch is not checked and marked', () => {
    render(<Switch aria-label="Enabled" checked onChange={() => {}} indeterminate />)
    const toggle = screen.getByRole<HTMLInputElement>('checkbox', {name: /Enabled/})

    expect(toggle.checked).toBe(false)
    expect(toggle.indeterminate).toBe(true)
    expect(toggle).toHaveAttribute('data-indeterminate')
  })

  test('draws a track and a thumb and disables a read-only switch', () => {
    render(<Switch aria-label="Enabled" readOnly checked onChange={() => {}} />)
    const toggle = screen.getByRole('checkbox', {name: 'Enabled'})
    const root = toggle.closest('[data-ui="Switch"]') as HTMLElement

    expect(toggle).toBeDisabled()
    expect(toggle).toHaveAttribute('data-read-only')
    expect(root.querySelector('[data-ui="Switch__track"]')).not.toBeNull()
    expect(root.querySelector('[data-ui="Switch__thumb"]')).not.toBeNull()
  })
})
