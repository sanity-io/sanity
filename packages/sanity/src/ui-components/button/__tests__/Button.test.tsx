import {AddIcon} from '@sanity/icons/Add'
import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {Button} from '../Button'

describe('Button', () => {
  it('renders its text and takes clicks', async () => {
    const onClick = vi.fn()
    const user = userEvent.setup()
    render(<Button onClick={onClick} text="Publish" tone="primary" />)

    await user.click(screen.getByRole('button', {name: 'Publish'}))

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('exposes its mode, tone and selection as data attributes the styles read', () => {
    render(<Button mode="ghost" selected text="Ghost" tone="critical" />)

    const button = screen.getByRole('button', {name: 'Ghost'})
    expect(button).toHaveAttribute('data-mode', 'ghost')
    expect(button).toHaveAttribute('data-tone', 'critical')
    expect(button).toHaveAttribute('data-selected')
  })

  it('reads the neutral tone as the default tone', () => {
    render(<Button text="Neutral" tone="neutral" />)

    expect(screen.getByRole('button', {name: 'Neutral'})).toHaveAttribute('data-tone', 'default')
  })

  it('does not take clicks while it is disabled', async () => {
    const onClick = vi.fn()
    const user = userEvent.setup()
    render(<Button disabled onClick={onClick} text="Disabled" />)

    await user.click(screen.getByRole('button', {name: 'Disabled'}))

    expect(onClick).not.toHaveBeenCalled()
  })

  it('renders an icon-only button named by its aria-label', () => {
    render(<Button aria-label="Add item" icon={AddIcon} tooltipProps={null} />)

    expect(screen.getByRole('button', {name: 'Add item'})).toBeInTheDocument()
  })

  it('renders a link for as="a"', () => {
    render(<Button as="a" href="/docs" text="Docs" />)

    expect(screen.getByRole('link', {name: 'Docs'})).toHaveAttribute('href', '/docs')
  })
})
