import {AddIcon} from '@sanity/icons/Add'
import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {Button} from './Button'

describe('Button', () => {
  it('renders its text as the name of a button and forwards test ids and handlers', async () => {
    const onClick = vi.fn()
    render(<Button data-testid="publish" onClick={onClick} text="Publish" tone="primary" />)

    const button = screen.getByRole('button', {name: 'Publish'})
    expect(button).toHaveAttribute('data-testid', 'publish')
    expect(button).toHaveAttribute('type', 'button')

    await userEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('does not run the click of a disabled button', async () => {
    const onClick = vi.fn()
    render(<Button disabled onClick={onClick} text="Publish" />)

    const button = screen.getByRole('button', {name: 'Publish'})
    expect(button).toHaveAttribute('aria-disabled', 'true')

    await userEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('names an icon-only button after its aria-label, or after its tooltip', () => {
    const {rerender} = render(
      <Button aria-label="Add item" icon={AddIcon} tooltipProps={{content: 'Add'}} />,
    )
    expect(screen.getByRole('button', {name: 'Add item'})).toBeInTheDocument()

    rerender(<Button icon={AddIcon} tooltipProps={{content: 'Add'}} />)
    expect(screen.getByRole('button', {name: 'Add'})).toBeInTheDocument()
  })

  it('marks a selected button and shows a loading one as busy', () => {
    const {rerender} = render(<Button mode="bleed" selected text="Selected" />)
    expect(screen.getByRole('button', {name: 'Selected'})).toHaveAttribute('data-selected')

    rerender(<Button loading text="Saving" />)
    expect(screen.getByRole('button', {name: 'Saving'})).toHaveAttribute('aria-busy', 'true')
  })

  it('renders a link when it has an href', () => {
    render(<Button href="/desk" text="Desk" />)
    expect(screen.getByRole('link', {name: 'Desk'})).toHaveAttribute('href', '/desk')
  })

  it('renders as the component it is given, which resolves its own destination', () => {
    function Destination({children, ...props}: React.ComponentProps<'a'>) {
      return (
        <a {...props} href="/resolved">
          {children}
        </a>
      )
    }
    render(<Button as={Destination} text="Go" />)

    const link = screen.getByRole('link', {name: 'Go'})
    expect(link).toHaveAttribute('href', '/resolved')
    expect(link).not.toHaveAttribute('to')
  })

  it('keeps a disabled button that renders as an anchor an anchor, with no destination', async () => {
    const onClick = vi.fn()
    render(<Button as="a" disabled onClick={onClick} role="link" text="Go" />)

    const link = screen.getByRole('link', {name: 'Go'})
    expect(link.tagName).toBe('A')
    expect(link).not.toHaveAttribute('href')
    expect(link).toHaveAttribute('aria-disabled', 'true')

    await userEvent.click(link)
    expect(onClick).not.toHaveBeenCalled()
  })
})
