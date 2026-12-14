import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {Popover} from '..'

describe('Popover', () => {
  it('holds its content in a Popover__wrapper inside the popup', () => {
    render(
      <Popover content={<p>Popover content</p>} open>
        <button type="button">Anchor</button>
      </Popover>,
    )
    const popup = screen.getByText('Popover content').closest('[popover]')!
    const wrapper = screen.getByText('Popover content').closest('[data-ui="Popover__wrapper"]')!
    expect(popup).toHaveAttribute('data-ui', 'Popover')
    expect(popup).toContainElement(wrapper as HTMLElement)
    expect(wrapper).not.toBe(popup)
  })

  it('keeps the data-ui a caller passes, as v4 does', () => {
    render(
      <Popover content={<p>Popover content</p>} data-ui="versionMenu" open>
        <button type="button">Anchor</button>
      </Popover>,
    )
    const popup = screen.getByText('Popover content').closest('[popover]')!
    expect(popup).toHaveAttribute('data-ui', 'versionMenu')
    expect(popup.querySelector('[data-ui="Popover__wrapper"]')).not.toBeNull()
  })
})
