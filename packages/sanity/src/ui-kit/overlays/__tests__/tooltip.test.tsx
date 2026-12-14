import {fireEvent, render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, test, vi} from 'vitest'

import {Tooltip, TooltipDelayGroupProvider, TooltipGroup} from '..'
import {installFakeMatchMedia} from '../../hooks/__tests__/fakeMatchMedia'
import {_resetMediaIndexStore} from '../../hooks/useMediaIndex'
import {LayerProvider, useLayer} from '../../layer'
import {findOpen, isHidden, queryOpen} from './hiddenContent'

describe('Tooltip', () => {
  test('opens on hover and closes when the pointer leaves', async () => {
    const user = userEvent.setup()
    render(
      <Tooltip content="Tip" data-testid="tip">
        <button type="button">reference</button>
      </Tooltip>,
    )
    expect(queryOpen('tip')).toBeNull()

    await user.hover(screen.getByRole('button', {name: 'reference'}))
    expect((await findOpen('tip')).textContent).toBe('Tip')

    await user.unhover(screen.getByRole('button', {name: 'reference'}))
    await waitFor(() => expect(queryOpen('tip')).toBeNull())
  })

  test('renders its content from the first render, hidden while closed', async () => {
    const user = userEvent.setup()
    render(
      <Tooltip content="Tip" data-testid="tip">
        <button type="button">reference</button>
      </Tooltip>,
    )
    const content = screen.getByTestId('tip')
    expect(isHidden(content)).toBe(true)

    await user.hover(screen.getByRole('button', {name: 'reference'}))
    expect(await findOpen('tip')).toBe(content)

    await user.unhover(screen.getByRole('button', {name: 'reference'}))
    await waitFor(() => expect(isHidden(content)).toBe(true))
    expect(screen.getByTestId('tip')).toBe(content)
  })

  test('keeps a closed tooltip out of the layer stack', async () => {
    function TopLayerProbe() {
      const {isTopLayer} = useLayer()
      return <output data-testid="top-layer">{String(isTopLayer)}</output>
    }
    const user = userEvent.setup()
    render(
      <LayerProvider>
        <TopLayerProbe />
        <Tooltip content="Tip" data-testid="tip">
          <button type="button">reference</button>
        </Tooltip>
      </LayerProvider>,
    )
    expect(screen.getByTestId('top-layer').textContent).toBe('true')

    await user.hover(screen.getByRole('button', {name: 'reference'}))
    await findOpen('tip')
    expect(screen.getByTestId('top-layer').textContent).toBe('false')

    await user.unhover(screen.getByRole('button', {name: 'reference'}))
    await waitFor(() => expect(screen.getByTestId('top-layer').textContent).toBe('true'))
  })

  test('renders only its child while disabled, as @sanity/ui does', () => {
    render(
      <Tooltip content="Tip" data-testid="tip" disabled>
        <button type="button">reference</button>
      </Tooltip>,
    )
    expect(screen.queryByTestId('tip')).toBeNull()
    expect(screen.getByRole('button', {name: 'reference'})).toBeTruthy()
  })

  test('opens on keyboard focus', async () => {
    const user = userEvent.setup()
    render(
      <Tooltip content="Tip" data-testid="tip">
        <button type="button">reference</button>
      </Tooltip>,
    )
    await user.tab()
    expect(await findOpen('tip')).toBeTruthy()
  })

  test('closes a tooltip opened by focus when the pointer moves anywhere off its reference, as v4 does', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Tooltip content="Tip" data-testid="tip">
          <button type="button">reference</button>
        </Tooltip>
        <p>elsewhere</p>
      </>,
    )
    await user.tab()
    await findOpen('tip')

    fireEvent.mouseMove(screen.getByRole('button', {name: 'reference'}))
    expect(queryOpen('tip')).not.toBeNull()

    fireEvent.mouseMove(screen.getByText('elsewhere'))
    await waitFor(() => expect(queryOpen('tip')).toBeNull())
    expect(screen.getByRole('button', {name: 'reference'})).toHaveFocus()
  })

  test('stays closed when it is enabled again after being disabled while open', async () => {
    const user = userEvent.setup()
    const {rerender} = render(
      <Tooltip content="Tip" data-testid="tip">
        <button type="button">reference</button>
      </Tooltip>,
    )
    await user.hover(screen.getByRole('button', {name: 'reference'}))
    await findOpen('tip')

    rerender(
      <Tooltip content="Tip" data-testid="tip" disabled>
        <button type="button">reference</button>
      </Tooltip>,
    )
    rerender(
      <Tooltip content="Tip" data-testid="tip">
        <button type="button">reference</button>
      </Tooltip>,
    )
    await waitFor(() => expect(queryOpen('tip')).toBeNull())
  })

  test('closes on a click of its reference, and passes the click on', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Tooltip content="Tip" data-testid="tip">
        <button onClick={onClick} type="button">
          reference
        </button>
      </Tooltip>,
    )
    await user.hover(screen.getByRole('button', {name: 'reference'}))
    await findOpen('tip')

    await user.click(screen.getByRole('button', {name: 'reference'}))
    expect(onClick).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(queryOpen('tip')).toBeNull())
  })

  test('closes on Escape and lets the key reach the window', async () => {
    const onKeyDown = vi.fn()
    window.addEventListener('keydown', onKeyDown)
    const user = userEvent.setup()
    render(
      <Tooltip content="Tip" data-testid="tip">
        <button type="button">reference</button>
      </Tooltip>,
    )
    await user.hover(screen.getByRole('button', {name: 'reference'}))
    await findOpen('tip')

    await user.keyboard('{Escape}')
    await waitFor(() => expect(queryOpen('tip')).toBeNull())
    expect(onKeyDown).toHaveBeenCalledWith(expect.objectContaining({key: 'Escape'}))
    window.removeEventListener('keydown', onKeyDown)
  })

  test('never opens without content, or while disabled', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Tooltip content="" data-testid="empty">
          <button type="button">no content</button>
        </Tooltip>
        <Tooltip content="Tip" data-testid="disabled" disabled>
          <button type="button">disabled</button>
        </Tooltip>
      </>,
    )
    await user.hover(screen.getByRole('button', {name: 'no content'}))
    await user.hover(screen.getByRole('button', {name: 'disabled'}))
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(queryOpen('empty')).toBeNull()
    expect(screen.queryByTestId('disabled')).toBeNull()
  })

  test('waits for its open delay', async () => {
    const user = userEvent.setup()
    render(
      <Tooltip content="Tip" data-testid="tip" delay={{open: 300, close: 0}}>
        <button type="button">reference</button>
      </Tooltip>,
    )
    await user.hover(screen.getByRole('button', {name: 'reference'}))
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(queryOpen('tip')).toBeNull()
    expect(await findOpen('tip', 2000)).toBeTruthy()
  })

  test('renders only its child without one', () => {
    const {container} = render(<Tooltip content="Tip" />)
    expect(container.innerHTML).toBe('')
  })

  test('adds 200 to the z-index of the layer it opens in', async () => {
    const user = userEvent.setup()
    render(
      <LayerProvider zOffset={10}>
        <Tooltip content="Tip" data-testid="tip">
          <button type="button">reference</button>
        </Tooltip>
      </LayerProvider>,
    )
    await user.hover(screen.getByRole('button', {name: 'reference'}))
    const tip = await findOpen('tip')
    expect(tip.closest<HTMLElement>('[data-ui="Tooltip"]')?.style.zIndex).toBe('210')
  })
})

describe('TooltipDelayGroupProvider', () => {
  test('opens a tooltip after the delay of the group', async () => {
    const user = userEvent.setup()
    render(
      <TooltipDelayGroupProvider delay={{open: 300, close: 0}}>
        <Tooltip content="Tip" data-testid="tip" delay={0}>
          <button type="button">reference</button>
        </Tooltip>
      </TooltipDelayGroupProvider>,
    )
    await user.hover(screen.getByRole('button', {name: 'reference'}))
    // The tooltip's own delay of 0 does not apply inside the group
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(queryOpen('tip')).toBeNull()
    expect(await findOpen('tip', 2000)).toBeTruthy()
  })
})

describe('TooltipGroup', () => {
  test('renders the element of `as`, keeps its props, and groups the tooltips inside it', async () => {
    const user = userEvent.setup()
    render(
      <TooltipGroup as="section" className="group" data-testid="group">
        <Tooltip content="Tip" data-testid="tip" delay={0}>
          <button type="button">reference</button>
        </Tooltip>
      </TooltipGroup>,
    )
    const group = screen.getByTestId('group')
    expect(group.tagName).toBe('SECTION')
    expect(group.dataset.ui).toBe('TooltipGroup')
    expect(group.classList.contains('group')).toBe(true)

    // The group's delay of 500ms replaces the tooltip's own
    await user.hover(screen.getByRole('button', {name: 'reference'}))
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(queryOpen('tip')).toBeNull()
    expect(await findOpen('tip', 2000)).toBeTruthy()
  })
  test('renders in place for `portal={false}`', async () => {
    const user = userEvent.setup()
    render(
      <div data-testid="host">
        <Tooltip content="Tip" data-testid="tip" portal={false}>
          <button type="button">reference</button>
        </Tooltip>
      </div>,
    )

    await user.hover(screen.getByRole('button', {name: 'reference'}))
    const tip = await findOpen('tip')
    expect(screen.getByTestId('host').contains(tip)).toBe(true)
  })

  test('holds no media query listener per closed tooltip', () => {
    _resetMediaIndexStore()
    const media = installFakeMatchMedia({width: 1024})
    render(
      <LayerProvider zOffset={1}>
        {Array.from({length: 10}, (_, index) => (
          <Tooltip content="Tip" key={index}>
            <button type="button">reference {index}</button>
          </Tooltip>
        ))}
      </LayerProvider>,
    )

    expect(screen.getAllByRole('button')).toHaveLength(10)
    expect(media.listenerCount()).toBe(0)
  })
})
