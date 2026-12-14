import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {type ComponentType, type PropsWithChildren} from 'react'
import {beforeAll, describe, expect, it, vi} from 'vitest'

import {Autocomplete} from '..'
import {createI18nWrapper} from '../../__tests__/testI18n'

const options = [{value: 'alpha'}, {value: 'beta'}]

let wrapper: ComponentType<PropsWithChildren>

beforeAll(async () => {
  wrapper = await createI18nWrapper()
})

describe('Autocomplete options', () => {
  it('have the ids v4 gave them and the input points at the highlighted one', async () => {
    render(<Autocomplete aria-label="Search" id="search" options={options} />, {wrapper})
    const input = screen.getByRole('combobox', {name: 'Search'})

    await userEvent.type(input, 'be')

    const option = screen.getByRole('option', {hidden: true, name: 'beta'})
    expect(option).toHaveAttribute('id', 'search-option-beta')
    await userEvent.keyboard('{ArrowDown}')
    expect(input).toHaveAttribute('aria-activedescendant', 'search-option-beta')
  })
})

describe('Autocomplete option labels', () => {
  it('keeps an option selectable when renderValue has no text for it', async () => {
    const onChange = vi.fn()
    render(
      <Autocomplete
        aria-label="Search"
        id="search"
        onChange={onChange}
        options={options}
        renderValue={() => ''}
      />,
      {wrapper},
    )

    await userEvent.type(screen.getByRole('combobox', {name: 'Search'}), 'a')
    await userEvent.keyboard('{ArrowDown}{Enter}')

    expect(onChange).toHaveBeenCalledWith('alpha')
  })
})

describe('Autocomplete open button', () => {
  it('is named "Open" unless the caller names it', () => {
    render(<Autocomplete aria-label="Search" id="search" openButton options={options} />, {wrapper})
    expect(screen.getByRole('button', {name: 'Open'})).toBeInTheDocument()
  })

  it('takes the name the caller gives it', () => {
    render(
      <Autocomplete
        aria-label="Search"
        id="search"
        openButton={{'aria-label': 'Show options'}}
        options={options}
      />,
      {wrapper},
    )
    expect(screen.getByRole('button', {name: 'Show options'})).toBeInTheDocument()
    expect(screen.queryByRole('button', {name: 'Open'})).not.toBeInTheDocument()
  })
})

describe('Autocomplete clear button', () => {
  it('empties the field, reports an empty value and a cleared query, and keeps focus in the input', async () => {
    const onChange = vi.fn()
    const onQueryChange = vi.fn()
    render(
      <Autocomplete
        aria-label="Search"
        clearButton
        id="search"
        onChange={onChange}
        onQueryChange={onQueryChange}
        options={options}
        value="alpha"
      />,
      {wrapper},
    )
    const input = screen.getByRole('combobox', {name: 'Search'})
    expect(input).toHaveValue('alpha')

    await userEvent.click(screen.getByRole('button', {name: 'Clear'}))

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('')
    expect(onQueryChange).toHaveBeenLastCalledWith(null)
    expect(input).toHaveFocus()
  })

  it('is not there unless asked for', () => {
    render(<Autocomplete aria-label="Search" id="search" options={options} value="alpha" />, {
      wrapper,
    })
    expect(screen.queryByRole('button', {name: 'Clear'})).not.toBeInTheDocument()
  })

  it('is not there without a value', () => {
    render(<Autocomplete aria-label="Search" clearButton id="search" options={options} />, {
      wrapper,
    })
    expect(screen.queryByRole('button', {name: 'Clear'})).not.toBeInTheDocument()
  })

  it('is not there while loading', () => {
    render(
      <Autocomplete
        aria-label="Search"
        clearButton
        id="search"
        loading
        options={options}
        value="alpha"
      />,
      {wrapper},
    )
    expect(screen.queryByRole('button', {name: 'Clear'})).not.toBeInTheDocument()
  })

  it('is not there when read-only or disabled', () => {
    const {rerender} = render(
      <Autocomplete
        aria-label="Search"
        clearButton
        id="search"
        options={options}
        readOnly
        value="alpha"
      />,
      {wrapper},
    )
    expect(screen.queryByRole('button', {name: 'Clear'})).not.toBeInTheDocument()

    rerender(
      <Autocomplete
        aria-label="Search"
        clearButton
        disabled
        id="search"
        options={options}
        value="alpha"
      />,
    )
    expect(screen.queryByRole('button', {name: 'Clear'})).not.toBeInTheDocument()
  })
})

describe('Autocomplete clearValueWhenEmpty', () => {
  it('keeps the value and reports no change when typing empties the text', async () => {
    const onChange = vi.fn()
    const onQueryChange = vi.fn()
    render(
      <Autocomplete
        aria-label="Search"
        clearValueWhenEmpty={false}
        id="search"
        onChange={onChange}
        onQueryChange={onQueryChange}
        options={options}
        value="alpha"
      />,
      {wrapper},
    )
    const input = screen.getByRole('combobox', {name: 'Search'})

    await userEvent.clear(input)

    expect(input).toHaveValue('')
    expect(onQueryChange).toHaveBeenLastCalledWith('')
    expect(onChange).not.toHaveBeenCalled()
  })
})
