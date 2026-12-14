import {ComposeIcon} from '@sanity/icons/Compose'
import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {StatusButton} from '../StatusButton'

describe('StatusButton', () => {
  it('marks the one element that is the status button as selected', () => {
    render(
      <StatusButton
        aria-label="Inspector"
        icon={ComposeIcon}
        selected
        tooltipProps={{content: 'Inspector'}}
      />,
    )
    const button = screen.getByRole('button', {name: 'Inspector'})
    expect(button).toHaveAttribute('data-ui', 'StatusButton')
    expect(button).toHaveAttribute('data-selected')
    expect(document.querySelectorAll('[data-ui="StatusButton"]')).toHaveLength(1)
  })

  it('does not mark an unselected button, nor one with text', () => {
    render(<StatusButton aria-label="Plain" icon={ComposeIcon} tooltipProps={null} />)
    expect(screen.getByRole('button', {name: 'Plain'})).not.toHaveAttribute('data-selected')
  })

  it('marks a selected button with text, and a link button', () => {
    render(
      <>
        <StatusButton aria-label="With text" selected text="Text" />
        <StatusButton
          aria-label="Link"
          forwardedAs="a"
          href="#link"
          icon={ComposeIcon}
          selected
          tooltipProps={null}
        />
      </>,
    )
    for (const name of ['With text', 'Link']) {
      const element = document.querySelector(`[aria-label="${name}"]`)!
      expect(element).toHaveAttribute('data-ui', 'StatusButton')
      expect(element).toHaveAttribute('data-selected')
    }
  })
})
