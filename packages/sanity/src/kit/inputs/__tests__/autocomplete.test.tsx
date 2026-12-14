import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {Autocomplete} from '..'

describe('Autocomplete selection', () => {
  const options = [{value: 'alpha'}, {value: 'beta'}, {value: 'gamma'}]

  it('keeps the selected option label in the field when uncontrolled', async () => {
    const onChange = vi.fn()
    const onSelect = vi.fn()
    render(
      <Autocomplete
        aria-label="Search"
        id="search"
        onChange={onChange}
        onSelect={onSelect}
        options={options}
        renderValue={(value) => value.toUpperCase()}
      />,
    )
    const input = screen.getByRole('combobox', {name: 'Search'})

    await userEvent.type(input, 'be')
    await userEvent.click(screen.getByRole('option', {hidden: true, name: 'BETA'}))

    expect(input).toHaveValue('BETA')
    expect(onChange).toHaveBeenCalledWith('beta')
    expect(onSelect).toHaveBeenCalledWith('beta')
  })

  it('selects with the keyboard', async () => {
    const onSelect = vi.fn()
    render(<Autocomplete aria-label="Search" id="search" onSelect={onSelect} options={options} />)
    const input = screen.getByRole('combobox', {name: 'Search'})

    await userEvent.type(input, 'ga')
    await userEvent.keyboard('{ArrowDown}{Enter}')

    expect(onSelect).toHaveBeenCalledWith('gamma')
    expect(input).toHaveValue('gamma')
  })

  it('reports the value of the chosen option, not of the highlighted or matching label', async () => {
    const onSelect = vi.fn()
    const people = [
      {name: 'Same label', value: 'first'},
      {name: 'Same label', value: 'second'},
    ]
    render(
      <Autocomplete
        aria-label="Person"
        filterOption={() => true}
        id="person"
        onSelect={onSelect}
        openOnFocus
        options={people}
        renderOption={(option) => <span>{option.name}</span>}
        renderValue={(_value, option) => option?.name ?? ''}
      />,
    )
    await userEvent.click(screen.getByRole('combobox', {name: 'Person'}))
    const rows = screen.getAllByRole('option', {hidden: true})
    expect(rows).toHaveLength(2)

    await userEvent.click(rows[1]!)

    expect(onSelect).toHaveBeenCalledWith('second')
  })

  it('clears the selection when the text is cleared, and the field with it', async () => {
    const onChange = vi.fn()
    render(<Autocomplete aria-label="Search" id="search" onChange={onChange} options={options} />)
    const input = screen.getByRole('combobox', {name: 'Search'})
    await userEvent.type(input, 'be')
    await userEvent.click(screen.getByRole('option', {hidden: true, name: 'beta'}))
    expect(input).toHaveValue('beta')

    await userEvent.clear(input)

    expect(onChange).toHaveBeenLastCalledWith('')
    expect(input).toHaveValue('')
  })

  it('follows a controlled value instead of its own selection', async () => {
    render(<Autocomplete aria-label="Search" id="search" options={options} value="alpha" />)
    const input = screen.getByRole('combobox', {name: 'Search'})
    await userEvent.clear(input)
    await userEvent.type(input, 'ga')
    await userEvent.click(screen.getByRole('option', {hidden: true, name: 'gamma'}))

    expect(input).toHaveValue('alpha')
  })

  it('replaces what was typed when the caller gives it a new value', async () => {
    const {rerender} = render(
      <Autocomplete aria-label="Search" id="search" options={options} value="alpha" />,
    )
    const input = screen.getByRole('combobox', {name: 'Search'})
    await userEvent.type(input, 'x')
    expect(input).toHaveValue('alphax')

    rerender(<Autocomplete aria-label="Search" id="search" options={options} value="" />)
    expect(input).toHaveValue('')
  })
})

describe('Autocomplete openButton', () => {
  it('runs the onClick of the open button as well as opening the list', async () => {
    const onClick = vi.fn()
    render(
      <Autocomplete
        aria-label="Search"
        id="search"
        openButton={{'aria-label': 'Open', onClick}}
        options={[{value: 'alpha'}]}
      />,
    )
    const button = screen.getByRole('button', {name: 'Open'})
    expect(screen.getByRole('combobox', {name: 'Search'})).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(button)

    expect(onClick).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('combobox', {name: 'Search'})).toHaveAttribute('aria-expanded', 'true')
  })
})

describe('Autocomplete renderPopup', () => {
  const options = [{value: 'alpha'}, {value: 'beta'}]

  it('puts the list in custom popup content and receives the matches and the loading state', async () => {
    const seen: Array<{
      hasOptions: boolean
      loading: boolean
      query: string | null
      count: number
    }> = []
    render(
      <Autocomplete
        aria-label="Search"
        id="search"
        options={options}
        renderPopup={({hasOptions, list, loading, options: shown, query}) => {
          seen.push({count: shown.length, hasOptions, loading, query})
          return <div data-testid="popup">{hasOptions ? list : <p>No results for {query}</p>}</div>
        }}
      />,
    )
    const input = screen.getByRole('combobox', {name: 'Search'})

    await userEvent.type(input, 'al')
    expect(screen.getByTestId('popup')).toContainElement(
      screen.getByRole('listbox', {hidden: true}),
    )
    expect(screen.getAllByRole('option', {hidden: true})).toHaveLength(1)

    await userEvent.type(input, 'zzz')
    expect(screen.getByText('No results for alzzz')).toBeInTheDocument()
    expect(document.querySelector('[data-slot="autocomplete-list"]')).toBeNull()
    expect(seen.at(-1)).toMatchObject({count: 0, hasOptions: false, loading: false, query: 'alzzz'})
  })

  it('leaves the popup out while renderPopup returns null', async () => {
    render(
      <Autocomplete
        aria-label="Search"
        id="search"
        loading
        options={options}
        renderPopup={({list, loading}) => (loading ? null : list)}
      />,
    )
    await userEvent.type(screen.getByRole('combobox', {name: 'Search'}), 'a')
    expect(document.querySelector('[data-slot="autocomplete-content"]')).toBeNull()
  })

  it('hands the popup element to popupRef', async () => {
    const popupRef = {current: null as HTMLDivElement | null}
    render(
      <Autocomplete
        aria-label="Search"
        id="search"
        options={options}
        popupRef={popupRef}
        renderPopup={({list}) => list}
      />,
    )
    await userEvent.type(screen.getByRole('combobox', {name: 'Search'}), 'a')
    expect(popupRef.current).toContainElement(screen.getByRole('listbox', {hidden: true}))
  })
})
