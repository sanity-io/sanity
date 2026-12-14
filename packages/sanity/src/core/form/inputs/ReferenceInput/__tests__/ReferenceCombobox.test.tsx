import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {type ReactNode, useState} from 'react'
import {describe, expect, test, vi} from 'vitest'

import {
  ReferenceCombobox,
  type ReferenceComboboxOption,
  type ReferenceComboboxPopoverProps,
} from '../ReferenceCombobox'

interface TestOption extends ReferenceComboboxOption {
  title: string
}

// Without an i18n instance the translation hook answers with the key
const CLEAR_LABEL = 'inputs.reference.action.clear'

const SHOW_ALL = () => true

const OPTIONS: TestOption[] = [
  {value: 'author-1', title: 'Ada Lovelace'},
  {value: 'author-2', title: 'Grace Hopper'},
  {value: 'author-3', title: 'Katherine Johnson'},
]

function renderPopover({content, hidden}: ReferenceComboboxPopoverProps): ReactNode {
  return <div data-testid="results">{hidden ? null : content}</div>
}

function renderOption(option: TestOption) {
  return (
    <button type="button" data-testid={`option-${option.value}`}>
      {option.title}
    </button>
  )
}

function renderValue(value: string, option?: TestOption) {
  return option?.title ?? value
}

function Harness(props: {
  filterOption?: (query: string, option: TestOption) => boolean
  defaultFilter?: boolean
  onChange?: (value: string) => void
  onQueryChange?: (query: string | null) => void
  initialValue?: string
  readOnly?: boolean
}) {
  const [value, setValue] = useState(props.initialValue)
  return (
    <ReferenceCombobox
      filterOption={props.defaultFilter ? undefined : (props.filterOption ?? SHOW_ALL)}
      id="reference"
      onChange={(next) => {
        setValue(next)
        props.onChange?.(next)
      }}
      onQueryChange={props.onQueryChange}
      openButton={{}}
      options={OPTIONS}
      placeholder="Type to search"
      readOnly={props.readOnly}
      renderOption={renderOption}
      renderPopover={renderPopover}
      renderValue={renderValue}
      value={value}
    />
  )
}

describe('ReferenceCombobox', () => {
  test('reports what is typed and lists the options while the user is searching', async () => {
    const onQueryChange = vi.fn()
    render(<Harness onQueryChange={onQueryChange} />)

    expect(screen.queryByTestId('option-author-1')).not.toBeInTheDocument()

    const input = screen.getByRole('combobox')
    await userEvent.click(input)
    await userEvent.type(input, 'gra')

    expect(onQueryChange).toHaveBeenLastCalledWith('gra')
    expect(input).toHaveValue('gra')
    expect(input).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getAllByRole('option')).toHaveLength(OPTIONS.length)
  })

  test('lists only the options the filter lets through, and all of them when it is replaced', async () => {
    const {unmount} = render(<Harness defaultFilter />)
    // The default filter looks for the query in the value of an option
    await userEvent.type(screen.getByRole('combobox'), 'author-2')
    expect(screen.getAllByRole('option')).toHaveLength(1)
    unmount()

    render(<Harness />)
    await userEvent.type(screen.getByRole('combobox'), 'zzz')
    expect(screen.getAllByRole('option')).toHaveLength(OPTIONS.length)
  })

  test('selects the option that is clicked, and shows its value in the input', async () => {
    const onChange = vi.fn()
    const onQueryChange = vi.fn()
    render(<Harness onChange={onChange} onQueryChange={onQueryChange} />)

    const input = screen.getByRole('combobox')
    await userEvent.type(input, 'a')
    await userEvent.click(screen.getByTestId('option-author-2'))

    expect(onChange).toHaveBeenCalledExactlyOnceWith('author-2')
    expect(onQueryChange).toHaveBeenLastCalledWith(null)
    expect(input).toHaveValue('Grace Hopper')
    expect(screen.queryByTestId('option-author-1')).not.toBeInTheDocument()
  })

  test('moves through the options with the arrow keys and selects with Enter', async () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)

    const input = screen.getByRole('combobox')
    await userEvent.type(input, 'a')
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')

    const options = screen.getAllByRole('option')
    expect(options[1]).toHaveAttribute('aria-selected', 'true')
    expect(input).toHaveAttribute('aria-activedescendant', options[1].id)

    await userEvent.keyboard('{Enter}')
    expect(onChange).toHaveBeenCalledExactlyOnceWith('author-2')
  })

  test('drops the query on Escape and keeps the selected value', async () => {
    const onQueryChange = vi.fn()
    render(<Harness initialValue="author-1" onQueryChange={onQueryChange} />)

    const input = screen.getByRole('combobox')
    expect(input).toHaveValue('Ada Lovelace')

    await userEvent.type(input, 'x')
    expect(screen.getAllByRole('option')).toHaveLength(OPTIONS.length)

    await userEvent.keyboard('{Escape}')
    expect(onQueryChange).toHaveBeenLastCalledWith(null)
    expect(screen.queryByRole('option')).not.toBeInTheDocument()
    expect(input).toHaveValue('Ada Lovelace')
  })

  test('clears the selection with the clear button, reporting an empty value', async () => {
    const onChange = vi.fn()
    render(<Harness initialValue="author-1" onChange={onChange} />)

    await userEvent.click(screen.getByRole('button', {name: CLEAR_LABEL}))

    expect(onChange).toHaveBeenCalledExactlyOnceWith('')
    expect(screen.getByRole('combobox')).toHaveValue('')
    expect(screen.queryByRole('button', {name: CLEAR_LABEL})).not.toBeInTheDocument()
  })

  test('has no buttons and does not edit while it is read-only', () => {
    render(<Harness initialValue="author-1" readOnly />)

    const input = screen.getByRole('combobox')
    expect(input).toHaveAttribute('readonly')
    expect(screen.queryByRole('button', {name: CLEAR_LABEL})).not.toBeInTheDocument()
    expect(screen.queryByRole('button', {name: 'Open'})).not.toBeInTheDocument()
  })
})
