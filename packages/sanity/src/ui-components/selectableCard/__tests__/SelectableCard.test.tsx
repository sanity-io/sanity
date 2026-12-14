import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {type ReactNode} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {SelectableCard} from '../SelectableCard'

function Italic(props: {children?: ReactNode}) {
  return <i {...props} />
}

describe('SelectableCard', () => {
  it('renders a button that takes clicks', async () => {
    const onClick = vi.fn()
    const user = userEvent.setup()
    render(<SelectableCard onClick={onClick}>Open</SelectableCard>)

    await user.click(screen.getByRole('button', {name: 'Open'}))

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('renders a link for as="a"', () => {
    render(
      <SelectableCard as="a" href="/docs">
        Docs
      </SelectableCard>,
    )

    expect(screen.getByRole('link', {name: 'Docs'})).toHaveAttribute('href', '/docs')
  })

  it('renders the component it is given, with the props the call site passes', () => {
    render(
      <SelectableCard as={Italic} data-testid="x">
        Custom
      </SelectableCard>,
    )

    expect(screen.getByTestId('x').tagName).toBe('I')
  })

  it('exposes its state and tone as data attributes the styles read', () => {
    render(
      <SelectableCard muted pressed selected tone="primary">
        State
      </SelectableCard>,
    )

    const card = screen.getByRole('button', {name: 'State'})
    expect(card).toHaveAttribute('data-selected')
    expect(card).toHaveAttribute('data-pressed')
    expect(card).toHaveAttribute('data-muted')
    expect(card).toHaveAttribute('data-tone', 'primary')
  })

  it('reads a tone without selectable colours as the default tone', () => {
    render(<SelectableCard tone="transparent">Transparent</SelectableCard>)

    expect(screen.getByRole('button', {name: 'Transparent'})).toHaveAttribute(
      'data-tone',
      'default',
    )
  })

  it('does not take clicks while it is disabled', async () => {
    const onClick = vi.fn()
    const user = userEvent.setup()
    render(
      <SelectableCard disabled onClick={onClick}>
        Disabled
      </SelectableCard>,
    )

    await user.click(screen.getByRole('button', {name: 'Disabled'}))

    expect(onClick).not.toHaveBeenCalled()
  })
})
