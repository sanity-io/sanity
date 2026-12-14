import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it} from 'vitest'

import {Tooltip} from '../Tooltip'

describe('Tooltip', () => {
  it('does not mount its content while closed, and mounts it on hover', async () => {
    render(
      <Tooltip content="Publish">
        <button type="button">Trigger</button>
      </Tooltip>,
    )
    expect(screen.queryByRole('tooltip')).toBeNull()
    await userEvent.hover(screen.getByRole('button', {name: 'Trigger'}))
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Publish')
  })

  it('adds its id to the description of the trigger and keeps the ones it has', async () => {
    render(
      <Tooltip content="Publish">
        <button aria-describedby="hint" type="button">
          Trigger
        </button>
      </Tooltip>,
    )
    const trigger = screen.getByRole('button', {name: 'Trigger'})
    expect(trigger).toHaveAttribute('aria-describedby', 'hint')
    await userEvent.hover(trigger)
    const tooltip = await screen.findByRole('tooltip')
    expect(trigger.getAttribute('aria-describedby')?.split(' ')).toEqual(['hint', tooltip.id])
  })

  it('describes the control inside a wrapper trigger', async () => {
    render(
      <Tooltip content="Publish">
        <span data-testid="wrapper">
          <button type="button">Inner</button>
        </span>
      </Tooltip>,
    )
    await userEvent.hover(screen.getByTestId('wrapper'))
    const tooltip = await screen.findByRole('tooltip')
    expect(screen.getByRole('button', {name: 'Inner'})).toHaveAttribute(
      'aria-describedby',
      tooltip.id,
    )
  })

  it('does not open for empty content or when disabled', async () => {
    render(
      <>
        <Tooltip content="">
          <button type="button">Empty</button>
        </Tooltip>
        <Tooltip content="Off" disabled>
          <button type="button">Off</button>
        </Tooltip>
      </>,
    )
    await userEvent.hover(screen.getByRole('button', {name: 'Empty'}))
    await userEvent.hover(screen.getByRole('button', {name: 'Off'}))
    await new Promise((resolve) => setTimeout(resolve, 600))
    expect(screen.queryByRole('tooltip')).toBeNull()
  })
})
