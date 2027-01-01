import {cleanup, fireEvent, render, screen, within} from '@testing-library/react'
import {useState} from 'react'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {Combobox, type ComboboxGroup} from './Combobox'

vi.mock('sanity/i18n', () => ({
  defineLocaleResourceBundle: (bundle: unknown) => bundle,
  useTranslation: () => ({t: (key: string) => key}),
}))

const FRUITS = ['apple', 'apricot', 'banana', 'cherry']

function fruitGroup(fruit: string): ComboboxGroup {
  return fruit.startsWith('a') ? {key: 'a', label: 'A fruits'} : {key: 'other'}
}

function Harness(props: {
  initial?: string
  grouped?: boolean
  onParentKeyDown?: (key: string) => void
}) {
  const {initial = '', grouped = false, onParentKeyDown} = props
  const [value, setValue] = useState(initial)
  return (
    <div onKeyDown={(event) => onParentKeyDown?.(event.key)}>
      <Combobox
        aria-label="Fruit"
        filterOption={(query, fruit) => fruit.includes(query)}
        getOptionGroup={grouped ? fruitGroup : undefined}
        getOptionValue={(fruit) => fruit}
        id="fruit"
        onChange={setValue}
        options={FRUITS}
        renderOption={(fruit) => <span>{fruit}</span>}
        value={value}
      />
      <output data-testid="value">{value}</output>
    </div>
  )
}

function input() {
  return screen.getByRole('combobox')
}

function shownOptions() {
  const listbox = screen.queryByRole('listbox', {hidden: true})
  if (!listbox || input().getAttribute('aria-expanded') !== 'true') return []
  return within(listbox)
    .getAllByRole('option', {hidden: true})
    .map((option) => option.textContent)
}

function activeOption() {
  const id = input().getAttribute('aria-activedescendant')
  return id ? document.getElementById(id)?.textContent : undefined
}

describe('Combobox', () => {
  afterEach(() => cleanup())

  it('is a collapsed combobox until it opens', () => {
    render(<Harness />)
    expect(input().getAttribute('aria-expanded')).toBe('false')
    expect(input().getAttribute('aria-autocomplete')).toBe('list')
    expect(input().getAttribute('aria-controls')).toBeNull()
    expect(shownOptions()).toEqual([])
  })

  it('opens on ArrowDown at the first option, and moves through the options with the arrows', () => {
    render(<Harness />)
    fireEvent.keyDown(input(), {key: 'ArrowDown'})
    expect(shownOptions()).toEqual(FRUITS)
    expect(input().getAttribute('aria-controls')).toBe(screen.getByRole('listbox').id)
    expect(activeOption()).toBe('apple')
    fireEvent.keyDown(input(), {key: 'ArrowDown'})
    expect(activeOption()).toBe('apricot')
    fireEvent.keyDown(input(), {key: 'ArrowUp'})
    fireEvent.keyDown(input(), {key: 'ArrowUp'})
    // Past either end, the highlight wraps around
    expect(activeOption()).toBe('cherry')
    fireEvent.keyDown(input(), {key: 'ArrowDown'})
    expect(activeOption()).toBe('apple')
  })

  it('opens on ArrowUp at the last option, and on Alt+ArrowDown without a highlight', () => {
    render(<Harness />)
    fireEvent.keyDown(input(), {key: 'ArrowUp'})
    expect(activeOption()).toBe('cherry')
    fireEvent.keyDown(input(), {key: 'ArrowUp', altKey: true})
    expect(shownOptions()).toEqual([])
    fireEvent.keyDown(input(), {key: 'ArrowDown', altKey: true})
    expect(shownOptions()).toEqual(FRUITS)
    expect(input().getAttribute('aria-activedescendant')).toBeNull()
  })

  it('highlights the last option of a list whose options arrive after ArrowUp opened it', () => {
    function Loading(props: {options: string[]}) {
      return (
        <Combobox
          aria-label="Fruit"
          getOptionValue={(fruit) => fruit}
          id="fruit"
          onChange={() => {}}
          options={props.options}
          renderOption={(fruit) => <span>{fruit}</span>}
          value=""
        />
      )
    }
    const {rerender} = render(<Loading options={[]} />)
    fireEvent.keyDown(input(), {key: 'ArrowUp'})
    expect(activeOption()).toBeUndefined()
    rerender(<Loading options={FRUITS} />)
    expect(shownOptions()).toEqual(FRUITS)
    expect(activeOption()).toBe('cherry')
  })

  it('narrows the options to what is typed, without highlighting one', () => {
    render(<Harness />)
    fireEvent.change(input(), {target: {value: 'ap'}})
    expect(screen.getByTestId('value').textContent).toBe('ap')
    expect(shownOptions()).toEqual(['apple', 'apricot'])
    expect(input().getAttribute('aria-activedescendant')).toBeNull()
  })

  it('picks the highlighted option on Enter, and leaves Enter alone without one', () => {
    const onParentKeyDown = vi.fn()
    render(<Harness onParentKeyDown={onParentKeyDown} />)
    fireEvent.change(input(), {target: {value: 'an'}})
    fireEvent.keyDown(input(), {key: 'Enter'})
    // Nothing highlighted: the field's text stays and Enter reaches whatever holds the field
    expect(screen.getByTestId('value').textContent).toBe('an')
    expect(onParentKeyDown).toHaveBeenLastCalledWith('Enter')

    onParentKeyDown.mockClear()
    fireEvent.keyDown(input(), {key: 'ArrowDown'})
    fireEvent.keyDown(input(), {key: 'Enter'})
    expect(screen.getByTestId('value').textContent).toBe('banana')
    expect(input().getAttribute('aria-expanded')).toBe('false')
    expect(onParentKeyDown).not.toHaveBeenCalledWith('Enter')
  })

  it('closes on Escape without passing it on, and passes it on once closed', () => {
    const onParentKeyDown = vi.fn()
    render(<Harness initial="apple" onParentKeyDown={onParentKeyDown} />)
    fireEvent.keyDown(input(), {key: 'ArrowDown'})
    onParentKeyDown.mockClear()
    fireEvent.keyDown(input(), {key: 'Escape'})
    expect(shownOptions()).toEqual([])
    expect(screen.getByTestId('value').textContent).toBe('apple')
    expect(onParentKeyDown).not.toHaveBeenCalled()

    fireEvent.keyDown(input(), {key: 'Escape'})
    expect(onParentKeyDown).toHaveBeenCalledWith('Escape')
  })

  it('picks an option on click, and opens every option from the toggle', () => {
    render(<Harness initial="cherry" />)
    fireEvent.click(screen.getByLabelText('vision.combobox.show-options'))
    // The field's text does not narrow a list opened without typing
    expect(shownOptions()).toEqual(FRUITS)
    expect(document.activeElement).toBe(input())
    fireEvent.click(screen.getByRole('option', {name: 'banana', hidden: true}))
    expect(screen.getByTestId('value').textContent).toBe('banana')
    expect(shownOptions()).toEqual([])
  })

  it('groups the options under their headings until something is typed', () => {
    render(<Harness grouped />)
    fireEvent.keyDown(input(), {key: 'ArrowDown', altKey: true})
    const group = screen.getByRole('group', {name: 'A fruits', hidden: true})
    expect(
      within(group)
        .getAllByRole('option', {hidden: true})
        .map((option) => option.textContent),
    ).toEqual(['apple', 'apricot'])

    fireEvent.change(input(), {target: {value: 'a'}})
    expect(screen.queryByRole('group', {hidden: true})).toBeNull()
    expect(shownOptions()).toEqual(['apple', 'apricot', 'banana'])
  })

  it('stays open on a press in the input, and closes for good from the toggle', () => {
    render(<Harness />)
    const press = (element: Element) => {
      fireEvent.pointerDown(element)
      fireEvent.mouseDown(element)
      fireEvent.pointerUp(element)
      fireEvent.mouseUp(element)
      fireEvent.click(element)
    }
    const popoverOpen = () => document.querySelector('[popover]')?.matches(':popover-open')

    fireEvent.keyDown(input(), {key: 'ArrowDown'})
    press(input())
    expect(shownOptions()).toEqual(FRUITS)
    expect(popoverOpen()).toBe(true)

    press(screen.getByLabelText('vision.combobox.show-options'))
    expect(shownOptions()).toEqual([])
    expect(popoverOpen()).toBe(false)
  })

  it('closes when the input loses focus', () => {
    render(<Harness />)
    fireEvent.keyDown(input(), {key: 'ArrowDown'})
    fireEvent.blur(input())
    expect(shownOptions()).toEqual([])
  })
})
