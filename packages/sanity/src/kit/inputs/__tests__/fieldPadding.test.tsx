import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {Select, TextArea, TextInput} from '..'

/** The compiled style of a dynamic StyleX style is a custom property on the element. */
function trimmedPadding(element: HTMLElement): string {
  return element.getAttribute('style') ?? ''
}

describe('field padding', () => {
  it('takes the text ascender and descender, and the border, off the padding of a TextInput', () => {
    render(<TextInput aria-label="Name" />)
    const group = screen.getByRole('textbox', {name: 'Name'}).parentElement!
    const style = trimmedPadding(group)
    expect(style).toMatch(/calc\(var\(--[\w-]+\) - var\(--[\w-]+\) - var\(--[\w-]+\)\)/)
  })

  it('does the same for a TextArea and a Select', () => {
    render(
      <>
        <TextArea aria-label="Notes" />
        <Select aria-label="Fruit">
          <option value="apple">Apple</option>
        </Select>
      </>,
    )
    expect(trimmedPadding(screen.getByRole('textbox', {name: 'Notes'}))).toContain('calc(')
    expect(trimmedPadding(screen.getByRole('combobox', {name: 'Fruit'}))).toContain('calc(')
  })

  it('keeps the plain padding for a responsive padding', () => {
    render(<TextInput aria-label="Name" padding={[2, 3]} />)
    const group = screen.getByRole('textbox', {name: 'Name'}).parentElement!
    expect(trimmedPadding(group)).not.toMatch(/calc\(var\(--[\w-]+\) - var\(--[\w-]+\) - /)
  })
})
