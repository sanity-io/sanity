import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {Dialog} from '../Dialog'

describe('Dialog', () => {
  it('opens a native dialog with its header and body, and reports the close button', async () => {
    const onClose = vi.fn()
    render(
      <Dialog header="Edit title" id="edit" onClose={onClose}>
        <p>Body</p>
      </Dialog>,
    )

    const dialog = screen.getByRole('dialog', {name: 'Edit title'})
    expect(dialog).toHaveAttribute('open')
    expect(screen.getByText('Body')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', {name: 'Close'}))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('draws a header that is not a string above the body', () => {
    render(
      <Dialog header={<span>Rich header</span>} id="rich" onClose={() => undefined}>
        Body
      </Dialog>,
    )
    expect(screen.getByText('Rich header')).toBeInTheDocument()
  })

  it('portals nested dialogs inside the parent dialog element', () => {
    render(
      <Dialog header="Outer dialog" id="outer" onClose={() => undefined}>
        <Dialog header="Inner dialog" id="inner" onClose={() => undefined}>
          <p>Inner body</p>
        </Dialog>
      </Dialog>,
    )

    const outer = screen.getByRole('dialog', {name: 'Outer dialog'})
    const inner = screen.getByRole('dialog', {name: 'Inner dialog'})
    expect(outer.contains(inner)).toBe(true)
  })
})
