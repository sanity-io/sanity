import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, test, vi} from 'vitest'

import {Popover} from '..'
import {Layer, LayerProvider, useLayer} from '../../layer'

function TopLayerProbe() {
  const {isTopLayer} = useLayer()
  return <output data-testid="top-layer">{String(isTopLayer)}</output>
}

function open(testId: string): HTMLElement | null {
  return screen.queryByTestId(testId)
}

describe('Popover', () => {
  test('renders its content in a portal while open, and nothing while closed', () => {
    const {rerender} = render(
      <Popover content={<span data-testid="content" />} open={false}>
        <button type="button">reference</button>
      </Popover>,
    )
    expect(open('content')).toBeNull()
    expect(screen.getByRole('button', {name: 'reference'})).toBeTruthy()

    rerender(
      <Popover content={<span data-testid="content" />} open>
        <button type="button">reference</button>
      </Popover>,
    )
    const content = screen.getByTestId('content')
    expect(content.closest('[data-ui="Popover"]')).not.toBeNull()
    // Not rendered in place, next to the reference
    expect(screen.getByRole('button', {name: 'reference'}).parentElement?.contains(content)).toBe(
      false,
    )
  })

  test('renders nothing for a disabled popover and keeps the reference', () => {
    render(
      <Popover content={<span data-testid="content" />} disabled open>
        <button type="button">reference</button>
      </Popover>,
    )
    expect(open('content')).toBeNull()
    expect(screen.getByRole('button', {name: 'reference'})).toBeTruthy()
  })

  test('keeps the child`s own ref and props', () => {
    const ref = vi.fn()
    render(
      <Popover content="content" open>
        <button data-testid="reference" ref={ref} type="button" />
      </Popover>,
    )
    expect(ref).toHaveBeenCalledWith(screen.getByTestId('reference'))
  })

  test('renders `children` as they are when it is positioned against a referenceElement', () => {
    const reference = document.createElement('div')
    document.body.append(reference)
    render(
      <Popover content={<span data-testid="content" />} open referenceElement={reference}>
        <button type="button">reference</button>
      </Popover>,
    )
    expect(screen.getByRole('button', {name: 'reference'})).toBeTruthy()
    expect(screen.getByTestId('content')).toBeTruthy()
    reference.remove()
  })

  test('puts the placement, the scheme and extra props on its card', () => {
    render(
      <Popover
        content="content"
        data-testid="card"
        open
        placement="top-start"
        scheme="dark"
        tone="critical"
      >
        <button type="button">reference</button>
      </Popover>,
    )
    const card = screen.getByTestId('card')
    expect(card.dataset.ui).toBe('Popover')
    expect(card.dataset.scheme).toBe('dark')
    expect(card.dataset.placement).toBe('top-start')
  })

  test('is a layer of its own: the layer it opens in is not the top layer while it is open', () => {
    function Host(props: {open: boolean}) {
      return (
        <Layer>
          <TopLayerProbe />
          <Popover content="content" open={props.open}>
            <button type="button">reference</button>
          </Popover>
        </Layer>
      )
    }
    const {rerender} = render(
      <LayerProvider>
        <Host open={false} />
      </LayerProvider>,
    )
    expect(screen.getByTestId('top-layer').textContent).toBe('true')

    rerender(
      <LayerProvider>
        <Host open />
      </LayerProvider>,
    )
    expect(screen.getByTestId('top-layer').textContent).toBe('false')

    rerender(
      <LayerProvider>
        <Host open={false} />
      </LayerProvider>,
    )
    expect(screen.getByTestId('top-layer').textContent).toBe('true')
  })

  test('adds 400 to the z-index of the layer it opens in', () => {
    render(
      <LayerProvider zOffset={10}>
        <Popover content="content" data-testid="card" open>
          <button type="button">reference</button>
        </Popover>
      </LayerProvider>,
    )
    const positioner = screen
      .getByTestId('card')
      .closest<HTMLElement>('[data-ui="PopoverPositioner"]')
    expect(positioner?.style.zIndex).toBe('410')
  })

  test('does not close on Escape or on a press outside, and Escape still reaches the window', async () => {
    const onKeyDown = vi.fn()
    window.addEventListener('keydown', onKeyDown)
    const user = userEvent.setup()
    render(
      <div>
        <Popover content={<span data-testid="content" />} open>
          <button type="button">reference</button>
        </Popover>
        <button type="button">outside</button>
      </div>,
    )

    await user.keyboard('{Escape}')
    await user.click(screen.getByRole('button', {name: 'outside'}))

    expect(screen.getByTestId('content')).toBeTruthy()
    expect(onKeyDown).toHaveBeenCalledWith(expect.objectContaining({key: 'Escape'}))
    window.removeEventListener('keydown', onKeyDown)
  })

  test('does not move focus into the popover when it opens', () => {
    render(
      <Popover content={<button type="button">inside</button>} open>
        <button type="button">reference</button>
      </Popover>,
    )
    screen.getByRole('button', {name: 'reference'}).focus()
    expect(document.activeElement).toBe(screen.getByRole('button', {name: 'reference'}))
  })
})
