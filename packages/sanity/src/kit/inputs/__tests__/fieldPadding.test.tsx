import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {Select, TextArea, TextInput} from '..'

function groupOf(name: string): HTMLElement {
  return screen.getByRole('textbox', {name}).parentElement!
}

describe('field padding', () => {
  it('is static for a TextInput, and follows the font size', () => {
    render(
      <>
        <TextInput aria-label="Two" fontSize={2} />
        <TextInput aria-label="One" fontSize={1} />
        <TextInput aria-label="Two again" fontSize={2} />
      </>,
    )
    expect(groupOf('Two')).not.toHaveAttribute('style')
    expect(groupOf('Two').className).not.toBe(groupOf('One').className)
    expect(groupOf('Two').className).toBe(groupOf('Two again').className)
  })

  it('is static for a TextArea and a Select', () => {
    render(
      <>
        <TextArea aria-label="Notes" />
        <Select aria-label="Fruit">
          <option value="apple">Apple</option>
        </Select>
      </>,
    )
    expect(screen.getByRole('textbox', {name: 'Notes'})).not.toHaveAttribute('style')
    expect(screen.getByRole('combobox', {name: 'Fruit'})).not.toHaveAttribute('style')
  })

  it('takes the plain padding for a step the theme has no tokens for', () => {
    render(
      <>
        <TextInput aria-label="Far" padding={12} />
        <TextInput aria-label="Near" padding={3} />
      </>,
    )
    expect(groupOf('Far').className).not.toBe(groupOf('Near').className)
  })
})
