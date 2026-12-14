import {act, render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {type Ref, useEffect, useRef, useState} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {Autocomplete} from '../Autocomplete'

const OPTIONS = [{value: 'apple'}, {value: 'apricot'}, {value: 'banana'}, {value: 'cherry'}]

function Controlled(props: Partial<React.ComponentProps<typeof Autocomplete>>) {
  const [value, setValue] = useState<string | undefined>(undefined)
  return (
    <Autocomplete
      id="fruit"
      onChange={(next) => {
        setValue(next)
        props.onChange?.(next)
      }}
      options={OPTIONS}
      placeholder="Pick a fruit"
      value={value}
      {...props}
    />
  )
}

function listOptions() {
  return screen.queryAllByRole('option').map((option) => option.textContent)
}

describe('Autocomplete', () => {
  it('renders an input that is a combobox, closed until a query is typed', () => {
    render(<Controlled />)
    const input = screen.getByRole('combobox')
    expect(input).toHaveAttribute('id', 'fruit')
    expect(input).toHaveAttribute('aria-owns', 'fruit-listbox')
    expect(input).toHaveAttribute('placeholder', 'Pick a fruit')
    expect(input).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('filters the options by the query and reports it', async () => {
    const user = userEvent.setup()
    const onQueryChange = vi.fn()
    render(<Controlled onQueryChange={onQueryChange} />)
    await user.type(screen.getByRole('combobox'), 'ap')
    expect(onQueryChange).toHaveBeenLastCalledWith('ap')
    expect(await screen.findByRole('listbox')).toHaveAttribute('id', 'fruit-listbox')
    expect(listOptions()).toEqual(['apple', 'apricot'])
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true')
  })

  it('gives each rendered option the id v4 gives it, `<id>-option-<value>`', async () => {
    const user = userEvent.setup()
    render(<Controlled />)
    await user.type(screen.getByRole('combobox'), 'ap')
    await screen.findByRole('listbox')

    expect(document.getElementById('fruit-option-apple')?.textContent).toBe('apple')
    expect(document.getElementById('fruit-option-apricot')?.textContent).toBe('apricot')
  })

  it('keeps the page around it in the accessibility tree while its results are open', async () => {
    const user = userEvent.setup()
    render(
      <>
        <button type="button">before</button>
        <Controlled />
        <button type="button">after</button>
      </>,
    )
    await user.type(screen.getByRole('combobox'), 'ap')
    await screen.findByRole('listbox')
    // oxlint-disable-next-line testing-library/no-unnecessary-act -- lets the observer see what Base UI marks
    await act(async () => {})

    expect(screen.getByRole('button', {name: 'before'})).not.toHaveAttribute('aria-hidden')
    expect(screen.getByRole('button', {name: 'after'})).not.toHaveAttribute('aria-hidden')
  })

  it('uses `filterOption` and `renderOption`', async () => {
    const user = userEvent.setup()
    render(
      <Controlled
        filterOption={(query, option) => option.value.endsWith(query)}
        renderOption={(option) => <span data-testid="row">{option.value.toUpperCase()}</span>}
      />,
    )
    await user.type(screen.getByRole('combobox'), 'na')
    await screen.findByRole('listbox')
    expect(screen.getAllByTestId('row').map((row) => row.textContent)).toEqual(['BANANA'])
  })

  it('selects an option by clicking it', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onChange = vi.fn()
    const onQueryChange = vi.fn()
    render(<Controlled onChange={onChange} onQueryChange={onQueryChange} onSelect={onSelect} />)
    const input = screen.getByRole('combobox')
    await user.type(input, 'ban')
    await user.click(await screen.findByRole('option', {name: 'banana'}))
    expect(onSelect).toHaveBeenCalledWith('banana')
    expect(onChange).toHaveBeenCalledWith('banana')
    expect(onQueryChange).toHaveBeenLastCalledWith(null)
    expect(input).toHaveValue('banana')
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
    expect(input).toHaveFocus()
  })

  it('selects the highlighted option with the arrow keys and Enter', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<Controlled onSelect={onSelect} />)
    await user.type(screen.getByRole('combobox'), 'ap')
    await screen.findByRole('listbox')
    await user.keyboard('{ArrowDown}{ArrowDown}')
    await waitFor(() =>
      expect(screen.getByRole('option', {name: 'apricot'})).toHaveAttribute('data-highlighted'),
    )
    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledWith('apricot')
    expect(screen.getByRole('combobox')).toHaveValue('apricot')
  })

  it('commits a choice made with the keyboard alone, as a click would', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onChange = vi.fn()
    const onQueryChange = vi.fn()
    render(<Controlled onChange={onChange} onQueryChange={onQueryChange} onSelect={onSelect} />)
    const input = screen.getByRole('combobox')
    await user.keyboard('{Tab}')
    expect(input).toHaveFocus()
    await user.keyboard('ban')
    await screen.findByRole('listbox')
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('banana')
    expect(onChange).toHaveBeenCalledExactlyOnceWith('banana')
    expect(onQueryChange).toHaveBeenLastCalledWith(null)
    expect(input).toHaveValue('banana')
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
    expect(input).toHaveFocus()
  })

  it('commits a click once, through the same path as the keyboard', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onChange = vi.fn()
    render(<Controlled onChange={onChange} onSelect={onSelect} />)
    await user.type(screen.getByRole('combobox'), 'ch')
    await user.click(await screen.findByRole('option', {name: 'cherry'}))
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('cherry')
    expect(onChange).toHaveBeenCalledExactlyOnceWith('cherry')
  })

  it('chooses the value that is already shown again', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<Controlled onSelect={onSelect} value="apple" />)
    const input = screen.getByRole('combobox')
    await user.clear(input)
    await user.type(input, 'apple')
    await screen.findByRole('listbox')
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('apple')
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
  })

  it('lets Escape through to the parent while the list is closed, and keeps it while open', async () => {
    const user = userEvent.setup()
    const onParentKeyDown = vi.fn()
    render(
      <div onKeyDown={(event) => onParentKeyDown(event.key)} role="presentation">
        <Controlled />
      </div>,
    )
    const input = screen.getByRole('combobox')
    await user.click(input)
    await user.keyboard('{Escape}')
    expect(onParentKeyDown).toHaveBeenCalledWith('Escape')

    onParentKeyDown.mockClear()
    await user.keyboard('ap')
    await screen.findByRole('listbox')
    await user.keyboard('{Escape}')
    expect(onParentKeyDown).not.toHaveBeenCalledWith('Escape')
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
    expect(input).toHaveValue('')
  })

  it('drops the query on Escape and keeps the focus in the input', async () => {
    const user = userEvent.setup()
    const onQueryChange = vi.fn()
    render(<Controlled onQueryChange={onQueryChange} value="cherry" />)
    const input = screen.getByRole('combobox')
    expect(input).toHaveValue('cherry')
    await user.clear(input)
    await user.type(input, 'ba')
    await screen.findByRole('listbox')
    await user.keyboard('{Escape}')
    expect(onQueryChange).toHaveBeenLastCalledWith(null)
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
    expect(input).toHaveValue('cherry')
    expect(input).toHaveFocus()
  })

  it('shows renderValue for the value, and the value of a prop change', async () => {
    const {rerender} = render(
      <Autocomplete
        id="fruit"
        options={OPTIONS}
        renderValue={(value) => value.toUpperCase()}
        value="apple"
      />,
    )
    expect(screen.getByRole('combobox')).toHaveValue('APPLE')
    rerender(
      <Autocomplete
        id="fruit"
        options={OPTIONS}
        renderValue={(value) => value.toUpperCase()}
        value="cherry"
      />,
    )
    expect(screen.getByRole('combobox')).toHaveValue('CHERRY')
  })

  it('lets the user clear and retype the text of a controlled value, as v4 does', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const onQueryChange = vi.fn()
    render(
      <>
        <Autocomplete
          id="fruit"
          onChange={onChange}
          onQueryChange={onQueryChange}
          options={OPTIONS}
          value="apple"
        />
        <button type="button">Elsewhere</button>
      </>,
    )
    const input = screen.getByRole('combobox')
    expect(input).toHaveValue('apple')

    await user.clear(input)
    expect(input).toHaveValue('')
    expect(onQueryChange).toHaveBeenLastCalledWith('')
    expect(onChange).not.toHaveBeenCalled()

    await user.type(input, 'ban')
    expect(input).toHaveValue('ban')
    expect(onQueryChange).toHaveBeenLastCalledWith('ban')

    await user.click(screen.getByText('Elsewhere'))
    expect(input).toHaveValue('apple')
    expect(onQueryChange).toHaveBeenLastCalledWith(null)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('types over a selected text of a controlled value', async () => {
    const user = userEvent.setup()
    render(<Autocomplete id="fruit" onChange={() => {}} options={OPTIONS} value="apple" />)
    const input = screen.getByRole('combobox')
    await user.click(input)
    await user.keyboard('{Control>}a{/Control}ban')
    expect(input).toHaveValue('ban')
  })

  it('opens on focus with `openOnFocus`, and with the open button', async () => {
    const user = userEvent.setup()
    const onOpenClick = vi.fn()
    render(
      <>
        <Controlled openButton={{onClick: onOpenClick}} value="apple" />
        <button type="button">Elsewhere</button>
      </>,
    )
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', {name: 'Open'}))
    expect(onOpenClick).toHaveBeenCalledTimes(1)
    expect(await screen.findByRole('listbox')).toBeInTheDocument()
    await user.click(screen.getByText('Elsewhere'))
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
  })

  it('opens on focus with `openOnFocus`', async () => {
    const user = userEvent.setup()
    render(<Controlled openOnFocus />)
    await user.click(screen.getByRole('combobox'))
    expect(await screen.findByRole('listbox')).toBeInTheDocument()
    expect(listOptions()).toEqual(['apple', 'apricot', 'banana', 'cherry'])
  })

  it('clears the value with the clear button', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Controlled onChange={onChange} value="apple" />)
    await user.click(screen.getByRole('button', {name: 'Clear'}))
    expect(onChange).toHaveBeenCalledWith('')
    expect(screen.getByRole('combobox')).toHaveValue('')
  })

  it('shows the loading state and does not allow a choice while loading', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<Controlled loading onSelect={onSelect} />)
    await user.type(screen.getByRole('combobox'), 'ap')
    await screen.findByRole('listbox')
    expect(screen.queryByRole('button', {name: 'Clear'})).not.toBeInTheDocument()
    await user.click(screen.getByRole('option', {name: 'apple'}))
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('is not interactive when disabled, and sets a custom validity', () => {
    const {rerender} = render(<Controlled customValidity="Not a fruit" />)
    const input = screen.getByRole<HTMLInputElement>('combobox')
    expect(input.validationMessage).toBe('Not a fruit')
    rerender(<Controlled disabled />)
    expect(screen.getByRole('combobox')).toBeDisabled()
  })

  it('renders the options in a popover of your own', async () => {
    const user = userEvent.setup()
    render(
      <Controlled
        renderPopover={({content, hidden, onMouseEnter, onMouseLeave}, ref) => (
          <div
            data-testid="mine"
            hidden={hidden}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            ref={ref}
          >
            {content ?? 'No results'}
          </div>
        )}
      />,
    )
    expect(screen.getByTestId('mine')).toHaveAttribute('hidden')
    const input = screen.getByRole('combobox')
    await user.type(input, 'xyz')
    expect(screen.getByTestId('mine')).not.toHaveAttribute('hidden')
    expect(screen.getByTestId('mine')).toHaveTextContent('No results')
    await user.clear(input)
    await user.type(input, 'ch')
    await waitFor(() =>
      expect(screen.getByTestId('mine')).toContainElement(
        screen.getByRole('option', {name: 'cherry'}),
      ),
    )
    await user.click(screen.getByRole('option', {name: 'cherry'}))
    expect(input).toHaveValue('cherry')
  })

  it('reports the focus and blur of the field', async () => {
    const user = userEvent.setup()
    const onFocus = vi.fn()
    const onBlur = vi.fn()
    render(
      <>
        <Controlled onBlur={onBlur} onFocus={onFocus} />
        <button type="button">Elsewhere</button>
      </>,
    )
    await user.click(screen.getByRole('combobox'))
    expect(onFocus).toHaveBeenCalledTimes(1)
    await user.click(screen.getByText('Elsewhere'))
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5))
    })
    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('composes the handlers of the caller with the ones of the input', async () => {
    const user = userEvent.setup()
    const onKeyDown = vi.fn()
    const onKeyUp = vi.fn()
    const onInput = vi.fn()
    const onFocus = vi.fn()
    const onSelect = vi.fn()
    render(
      <Controlled
        onFocus={onFocus}
        onInput={onInput}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onSelect={onSelect}
      />,
    )
    const input = screen.getByRole('combobox')
    await user.type(input, 'ap')
    await screen.findByRole('listbox')
    await user.keyboard('{ArrowDown}{Enter}')

    // The caller's handlers ran, and the input's own still moved the highlight and chose the option
    expect(onKeyDown.mock.calls.map(([event]) => event.key)).toEqual([
      'a',
      'p',
      'ArrowDown',
      'Enter',
    ])
    expect(onKeyUp).toHaveBeenCalledTimes(4)
    expect(onInput).toHaveBeenCalledTimes(2)
    expect(onFocus).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledWith('apple')
    expect(input).toHaveValue('apple')

    // Another focus is reported too, whatever the state of the field
    await user.click(screen.getByRole('combobox'))
    await user.tab()
    await user.click(input)
    expect(onFocus.mock.calls.length).toBeGreaterThan(1)
  })

  it('passes responsive padding and font sizes through', () => {
    render(
      <Controlled
        fontSize={[1, null, 3]}
        icon={<svg data-sanity-icon="x" />}
        openButton
        padding={[2, 3, 4]}
        value="apple"
      />,
    )

    const field = screen.getByRole('combobox').closest('[data-ui="TextInput"]')!
    expect(field.getAttribute('data-size')).toBe('1,1,3')
    // The field's padding and its gap are the padding of each breakpoint
    const customProperties = (field as HTMLElement).style
    expect(customProperties.getPropertyValue('--kit-padding')).not.toBe('')
    expect(customProperties.getPropertyValue('--kit-padding-bp1')).not.toBe('')
    expect(customProperties.getPropertyValue('--kit-padding-bp2')).not.toBe('')
    expect(customProperties.getPropertyValue('--kit-gap-bp2')).not.toBe('')
  })
})

describe('Autocomplete ref', () => {
  function MountFocus(props: {
    onFocus: () => void
    seen: (element: HTMLInputElement | null) => void
  }) {
    const ref = useRef<HTMLInputElement>(null)
    const mounted = useRef(false)
    useEffect(() => {
      if (mounted.current) return
      mounted.current = true
      props.seen(ref.current)
      ref.current?.focus()
    })
    return <Autocomplete id="fruit" onFocus={props.onFocus} options={OPTIONS} ref={ref} />
  }

  it('hands the input to the ref after the mount commit, as @sanity/ui does', async () => {
    const onFocus = vi.fn()
    const seen = vi.fn()
    render(<MountFocus onFocus={onFocus} seen={seen} />)

    // A mount effect finds no input, so it does not focus the field
    expect(seen).toHaveBeenCalledWith(null)
    expect(onFocus).not.toHaveBeenCalled()
    expect(document.body).toHaveFocus()
  })

  it('keeps the ref on the input for the rest of its life and clears it on unmount', async () => {
    let current: HTMLInputElement | null | undefined
    function Probe(props: {ref: Ref<HTMLInputElement>}) {
      return <Autocomplete id="fruit" options={OPTIONS} ref={props.ref} />
    }
    const ref = {
      get current() {
        return current ?? null
      },
      set current(value: HTMLInputElement | null) {
        current = value
      },
    }
    const {unmount} = render(<Probe ref={ref} />)

    await waitFor(() => expect(current).toBe(screen.getByRole('combobox')))
    unmount()
    expect(current).toBeNull()
  })
})
