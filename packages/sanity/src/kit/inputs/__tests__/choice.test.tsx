import {render, screen, within} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {useState} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {Autocomplete, Select} from '..'

/** The UI SDK list, apart from the native options of the hidden `<select>` beside it. */
function popup() {
  return within(screen.getByRole('listbox', {hidden: true}))
}

describe('Select', () => {
  it('lists the option children and reports the chosen value on a ChangeEvent-shaped object', async () => {
    const onChange = vi.fn()
    render(
      <Select aria-label="Fruit" name="fruit" onChange={onChange}>
        <option value="apple">Apple</option>
        <option value="pear">Pear</option>
        <option value="plum" disabled>
          Plum
        </option>
      </Select>,
    )

    await userEvent.click(screen.getByRole('combobox', {name: 'Fruit'}))
    const options = popup().getAllByRole('option', {hidden: true})
    expect(options.map((option) => option.textContent)).toEqual(['Apple', 'Pear', 'Plum'])

    await userEvent.click(popup().getByRole('option', {hidden: true, name: 'Pear'}))

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0]![0].currentTarget).toMatchObject({name: 'fruit', value: 'pear'})
  })

  it('shows the selected option in the trigger and follows the controlled value', async () => {
    function Controlled() {
      const [value, setValue] = useState('b')
      return (
        <Select
          aria-label="Letter"
          value={value}
          onChange={(event) => setValue(event.currentTarget.value)}
        >
          <option value="a">Alpha</option>
          <option value="b">Beta</option>
        </Select>
      )
    }
    render(<Controlled />)
    const trigger = screen.getByRole('combobox', {name: 'Letter'})
    expect(trigger).toHaveTextContent('Beta')

    await userEvent.click(trigger)
    await userEvent.click(popup().getByRole('option', {hidden: true, name: 'Alpha'}))

    expect(trigger).toHaveTextContent('Alpha')
  })

  it('renders optgroups as groups', async () => {
    render(
      <Select aria-label="Pick">
        <optgroup label="Fruit">
          <option value="apple">Apple</option>
        </optgroup>
        <optgroup label="Veg">
          <option value="leek">Leek</option>
        </optgroup>
      </Select>,
    )
    await userEvent.click(screen.getByRole('combobox', {name: 'Pick'}))
    const groups = popup().getAllByRole('group', {hidden: true})
    expect(groups).toHaveLength(2)
    expect(
      within(groups[0]!).getByRole('option', {hidden: true, name: 'Apple'}),
    ).toBeInTheDocument()
  })

  it('does not open while disabled', async () => {
    render(
      <Select aria-label="Fruit" disabled>
        <option value="apple">Apple</option>
      </Select>,
    )
    const trigger = screen.getByRole('combobox', {name: 'Fruit'})
    await userEvent.click(trigger)
    expect(trigger).toBeDisabled()
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })
})

describe('Autocomplete', () => {
  const options = [{value: 'alpha'}, {value: 'beta'}, {value: 'gamma'}]

  it('filters the options by the query and reports it', async () => {
    const onQueryChange = vi.fn()
    render(
      <Autocomplete
        aria-label="Search"
        id="search"
        onQueryChange={onQueryChange}
        options={options}
      />,
    )

    await userEvent.type(screen.getByRole('combobox', {name: 'Search'}), 'ga')

    expect(onQueryChange).toHaveBeenLastCalledWith('ga')
    expect(
      screen.getAllByRole('option', {hidden: true}).map((option) => option.textContent),
    ).toEqual(['gamma'])
  })

  it('selects an option with onChange and onSelect, and shows it with renderValue', async () => {
    const onChange = vi.fn()
    const onSelect = vi.fn()
    function Controlled() {
      const [value, setValue] = useState('')
      return (
        <Autocomplete
          aria-label="Search"
          id="search"
          onChange={(next) => {
            onChange(next)
            setValue(next)
          }}
          onSelect={onSelect}
          options={options}
          renderValue={(next) => next.toUpperCase()}
          value={value}
        />
      )
    }
    render(<Controlled />)
    const input = screen.getByRole('combobox', {name: 'Search'})

    await userEvent.type(input, 'be')
    await userEvent.click(screen.getByRole('option', {hidden: true, name: /BETA/i}))

    expect(onChange).toHaveBeenCalledWith('beta')
    expect(onSelect).toHaveBeenCalledWith('beta')
    expect(input).toHaveValue('BETA')
  })

  it('calls onChange with an empty string when the text is cleared', async () => {
    const onChange = vi.fn()
    render(
      <Autocomplete
        aria-label="Search"
        id="search"
        onChange={onChange}
        options={options}
        value="alpha"
      />,
    )
    const input = screen.getByRole('combobox', {name: 'Search'})
    expect(input).toHaveValue('alpha')

    await userEvent.clear(input)

    expect(onChange).toHaveBeenCalledWith('')
  })

  it('renders each option with renderOption', async () => {
    render(
      <Autocomplete
        aria-label="Search"
        id="search"
        openOnFocus
        options={options}
        renderOption={(option) => (
          <span data-testid={`option-${option.value}`}>{option.value}</span>
        )}
      />,
    )
    await userEvent.click(screen.getByRole('combobox', {name: 'Search'}))
    expect(screen.getByTestId('option-alpha')).toBeInTheDocument()
  })
})

describe('Autocomplete matchReferenceWidth', () => {
  async function popupClasses(matchReferenceWidth: boolean) {
    const {unmount} = render(
      <Autocomplete
        aria-label="Search"
        id="search"
        matchReferenceWidth={matchReferenceWidth}
        options={[{value: 'alpha'}]}
      />,
    )
    await userEvent.type(screen.getByRole('combobox', {name: 'Search'}), 'a')
    const popup = screen
      .getByRole('option', {hidden: true})
      .closest('[data-slot="autocomplete-content"]')
    const classes = new Set(popup?.className.split(' '))
    unmount()
    return classes
  }

  it('adds the anchor width to the popup, as the v4 popover option did', async () => {
    const plain = await popupClasses(false)
    const matched = await popupClasses(true)
    expect([...matched].filter((name) => !plain.has(name))).not.toHaveLength(0)
  })
})
