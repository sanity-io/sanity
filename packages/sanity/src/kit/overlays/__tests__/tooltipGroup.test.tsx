import {render, screen, waitFor} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {describe, expect, it} from 'vitest'

import {Tooltip, TooltipDelayGroupProvider, useTooltipDelayGroup} from '..'

function OpenTooltip() {
  const group = useTooltipDelayGroup()
  return <output aria-label="open">{group?.openTooltipId ?? 'none'}</output>
}

describe('TooltipDelayGroupProvider', () => {
  it('has no group outside a provider', () => {
    function Probe() {
      return (
        <output aria-label="group">{useTooltipDelayGroup() === null ? 'none' : 'group'}</output>
      )
    }
    render(<Probe />)
    expect(screen.getByLabelText('group')).toHaveTextContent('none')
  })

  it('gives the group delays to its tooltips, in place of their own delay', async () => {
    render(
      <>
        <TooltipDelayGroupProvider delay={{close: 0, open: 0}}>
          <Tooltip content="Grouped tip" delay={60_000}>
            <button type="button">Grouped</button>
          </Tooltip>
        </TooltipDelayGroupProvider>
        <Tooltip content="Isolated tip" delay={60_000}>
          <button type="button">Isolated</button>
        </Tooltip>
      </>,
    )
    const grouped = screen.getByText('Grouped tip').closest('[data-slot="tooltip-content"]')!
    const isolated = screen.getByText('Isolated tip').closest('[data-slot="tooltip-content"]')!

    await userEvent.hover(screen.getByRole('button', {name: /Isolated/}))
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(isolated).toHaveAttribute('hidden')
    await userEvent.unhover(screen.getByRole('button', {name: /Isolated/}))

    await userEvent.hover(screen.getByRole('button', {name: /Grouped/}))
    await waitFor(() => expect(grouped).not.toHaveAttribute('hidden'))
  })

  it('tells which tooltip of the group is open', async () => {
    render(
      <TooltipDelayGroupProvider delay={0}>
        <OpenTooltip />
        <Tooltip content="First tip">
          <button type="button">First</button>
        </Tooltip>
        <Tooltip content="Second tip">
          <button type="button">Second</button>
        </Tooltip>
      </TooltipDelayGroupProvider>,
    )
    const open = screen.getByLabelText('open')
    expect(open).toHaveTextContent('none')

    await userEvent.hover(screen.getByRole('button', {name: /First/}))
    await waitFor(() => expect(open).not.toHaveTextContent('none'))
    const first = open.textContent

    await userEvent.hover(screen.getByRole('button', {name: /Second/}))
    await waitFor(() => expect(open).not.toHaveTextContent(first!))
    expect(open).not.toHaveTextContent('none')

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(open).toHaveTextContent('none'))
  })
})
