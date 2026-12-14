import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {Select, TextArea, TextInput} from '..'
import {fieldIconSlot, fieldIconVars} from '../../interactive/fieldPadding.styles'
import {classesOf} from '../../primitives/__tests__/testUtils'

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

describe('field icons', () => {
  function slotOf(name: string): HTMLElement {
    return screen.getByRole('textbox', {name}).previousElementSibling as HTMLElement
  }

  it('are sized by the icon size of the field font size and trimmed, as in v4', () => {
    render(
      <>
        <TextInput aria-label="Zero" fontSize={0} icon={<svg data-sanity-icon />} />
        <TextInput aria-label="One" fontSize={1} icon={<svg data-sanity-icon />} />
        <TextInput aria-label="Three" fontSize={3} icon={<svg data-sanity-icon />} />
      </>,
    )
    for (const [name, size] of [
      ['Zero', 0],
      ['One', 1],
      ['Three', 3],
    ] as const) {
      const classes = Array.from(slotOf(name).classList)
      expect(classes).toEqual(expect.arrayContaining(classesOf(fieldIconSlot.slot)))
      expect(classes).toEqual(
        expect.arrayContaining(classesOf(fieldIconVars[`s${size}` as keyof typeof fieldIconVars])),
      )
      expect(slotOf(name)).not.toHaveAttribute('style')
    }
  })

  it('the icon on the right is sized like the one on the left', () => {
    render(<TextInput aria-label="Both" fontSize={1} icon={<svg />} iconRight={<svg />} />)
    const input = screen.getByRole('textbox', {name: 'Both'})
    expect(input.nextElementSibling?.className).toBe(input.previousElementSibling?.className)
  })

  it('writes the size of a responsive font size as custom properties', () => {
    render(<TextInput aria-label="Responsive" fontSize={[1, 2]} icon={<svg />} />)
    const style = slotOf('Responsive').getAttribute('style') ?? ''
    expect(style).toContain('var(--sanity-font-text-1-icon-size')
    expect(style).toContain('var(--sanity-font-text-2-icon-size')
  })
})
