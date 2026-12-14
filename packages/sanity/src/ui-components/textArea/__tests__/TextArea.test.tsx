import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {TextArea} from '../TextArea'

describe('TextArea', () => {
  it('forwards its ref to the textarea', () => {
    let element: HTMLTextAreaElement | null = null
    render(
      <TextArea
        aria-label="Notes"
        ref={(node) => {
          element = node
        }}
      />,
    )

    expect(element).toBe(screen.getByRole('textbox', {name: 'Notes'}))
  })

  it('marks the textarea invalid and sets its custom validity from customValidity', () => {
    const {rerender} = render(<TextArea aria-label="Notes" customValidity="Too short" />)
    const area = screen.getByRole<HTMLTextAreaElement>('textbox', {name: 'Notes'})

    expect(area).toHaveAttribute('aria-invalid', 'true')
    expect(area.validationMessage).toBe('Too short')

    rerender(<TextArea aria-label="Notes" customValidity="Still too short" />)
    expect(area.validationMessage).toBe('Still too short')

    rerender(<TextArea aria-label="Notes" />)
    expect(area.validationMessage).toBe('')
    expect(area).not.toHaveAttribute('aria-invalid')
  })

  it('applies the validity to the textarea a remount creates', () => {
    const {rerender} = render(<TextArea aria-label="Notes" customValidity="Bad" key="a" />)
    rerender(<TextArea aria-label="Notes" customValidity="Bad" key="b" />)

    expect(
      screen.getByRole<HTMLTextAreaElement>('textbox', {name: 'Notes'}).validationMessage,
    ).toBe('Bad')
  })
})
