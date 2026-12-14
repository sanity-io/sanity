import {act, render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {lazy, Suspense, useEffect, useRef} from 'react'
import {describe, expect, test, vi} from 'vitest'

import {Popover} from '..'
import {Layer, LayerProvider, useLayer} from '../../layer'
import {Card} from '../../layout'
import {KitProvider} from '../../theme'
import {schemeVars, scheme as schemeClass, tone as toneClass} from '../../theme/tones.css'
import {isHidden, queryOpen} from './hiddenContent'

function TopLayerProbe() {
  const {isTopLayer} = useLayer()
  return <output data-testid="top-layer">{String(isTopLayer)}</output>
}

const open = queryOpen

describe('Popover', () => {
  test('renders its content in a portal while open, and hidden once it has been open', async () => {
    const {rerender} = render(
      <Popover content={<span data-testid="content" />} open={false} portal>
        <button type="button">reference</button>
      </Popover>,
    )
    // Not mounted before anyone goes for the reference, as in `@sanity/ui`
    expect(screen.queryByTestId('content')).toBeNull()
    expect(screen.getByRole('button', {name: 'reference'})).toBeTruthy()

    rerender(
      <Popover content={<span data-testid="content" />} open portal>
        <button type="button">reference</button>
      </Popover>,
    )
    const content = screen.getByTestId('content')
    expect(content.closest('[data-ui="Popover"]')).not.toBeNull()
    // Not rendered in place, next to the reference
    expect(screen.getByRole('button', {name: 'reference'}).parentElement?.contains(content)).toBe(
      false,
    )

    rerender(
      <Popover content={<span data-testid="content" />} open={false} portal>
        <button type="button">reference</button>
      </Popover>,
    )
    await waitFor(() => expect(isHidden(screen.getByTestId('content'))).toBe(true))
    expect(open('content')).toBeNull()
  })

  test('mounts its content, hidden, once its reference gets the pointer or the focus', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Popover content={<span data-testid="hovered" />} open={false}>
          <button type="button">hover</button>
        </Popover>
        <Popover content={<span data-testid="focused" />} open={false}>
          <button type="button">focus</button>
        </Popover>
      </>,
    )
    expect(screen.queryByTestId('hovered')).toBeNull()
    expect(screen.queryByTestId('focused')).toBeNull()

    await user.hover(screen.getByRole('button', {name: 'hover'}))
    expect(isHidden(await screen.findByTestId('hovered'))).toBe(true)
    expect(screen.queryByTestId('focused')).toBeNull()

    screen.getByRole('button', {name: 'focus'}).focus()
    expect(isHidden(await screen.findByTestId('focused'))).toBe(true)
  })

  test('keeps a disabled popover closed and keeps the reference', () => {
    render(
      <Popover content={<span data-testid="content" />} disabled open>
        <button type="button">reference</button>
      </Popover>,
    )
    expect(open('content')).toBeNull()
    expect(screen.getByRole('button', {name: 'reference'})).toBeTruthy()
  })

  test('takes its content out of the DOM when it is disabled after being open, as @sanity/ui does', () => {
    const {rerender} = render(
      <Popover content={<span data-testid="content" />} open portal>
        <button type="button">reference</button>
      </Popover>,
    )
    expect(screen.getByTestId('content')).toBeTruthy()

    rerender(
      <Popover content={<span data-testid="content" />} disabled open={false} portal>
        <button type="button">reference</button>
      </Popover>,
    )
    expect(screen.queryByTestId('content')).toBeNull()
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

  test('keeps its content mounted and hidden once opened, and out of the layer stack', async () => {
    function Host(props: {open: boolean}) {
      return (
        <Layer>
          <TopLayerProbe />
          <Popover content={<span data-testid="content" />} open={props.open}>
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
    expect(open('content')).toBeNull()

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
    // Closed, the content is in the DOM but hidden, and the layer it is in is the top layer again
    await waitFor(() => expect(isHidden(screen.getByTestId('content'))).toBe(true))
    expect(screen.getByTestId('top-layer').textContent).toBe('true')
  })

  test('has its content ready to focus in the effect of the caller that opens it', async () => {
    const user = userEvent.setup()
    function Host(props: {open: boolean}) {
      const ref = useRef<HTMLInputElement>(null)
      useEffect(() => {
        if (props.open) ref.current?.focus()
      }, [props.open])
      return (
        <Popover content={<input aria-label="Search" ref={ref} />} open={props.open}>
          <button type="button">reference</button>
        </Popover>
      )
    }
    const {rerender} = render(<Host open={false} />)
    // The pointer on the reference mounts the content, as it does before a click opens it. A
    // popover that opens with no intent first (a first render with `open`) mounts its content in
    // the commit after `open`: Base UI's portal renders one commit late
    await user.hover(screen.getByRole('button', {name: 'reference'}))

    rerender(<Host open />)
    await waitFor(() => expect(screen.getByLabelText('Search')).toHaveFocus())
  })

  test('runs no effect of its content while closed', async () => {
    const mounted = vi.fn()
    const unmounted = vi.fn()
    function Content() {
      useEffect(() => {
        mounted()
        return unmounted
      }, [])
      return <span data-testid="content" />
    }
    const {rerender} = render(
      <Popover content={<Content />} open={false}>
        <button type="button">reference</button>
      </Popover>,
    )
    expect(mounted).not.toHaveBeenCalled()
    expect(screen.queryByTestId('content')).toBeNull()

    rerender(
      <Popover content={<Content />} open>
        <button type="button">reference</button>
      </Popover>,
    )
    await waitFor(() => expect(mounted).toHaveBeenCalledTimes(1))

    rerender(
      <Popover content={<Content />} open={false}>
        <button type="button">reference</button>
      </Popover>,
    )
    await waitFor(() => expect(unmounted).toHaveBeenCalledTimes(1))
  })

  test('renders a lazy child of the content while it is closed, and shows it once open', async () => {
    const user = userEvent.setup()
    let resolveChild: (module: {default: () => React.JSX.Element}) => void = () => {}
    const LazyChild = lazy(
      () =>
        new Promise<{default: () => React.JSX.Element}>((resolve) => {
          resolveChild = resolve
        }),
    )
    function Host(props: {open: boolean}) {
      return (
        <Popover
          content={
            <Suspense fallback={<span data-testid="fallback" />}>
              <LazyChild />
            </Suspense>
          }
          open={props.open}
        >
          <button type="button">reference</button>
        </Popover>
      )
    }
    const {rerender} = render(<Host open={false} />)
    await user.hover(screen.getByRole('button', {name: 'reference'}))
    expect(isHidden(await screen.findByTestId('fallback'))).toBe(true)

    await act(async () => {
      resolveChild({default: () => <span data-testid="lazy" />})
    })
    expect(isHidden(screen.getByTestId('lazy'))).toBe(true)

    rerender(<Host open />)
    expect(open('lazy')).not.toBeNull()
  })

  test('without a reference, renders the popup where its own style places it', () => {
    render(
      <Popover
        content={<span data-testid="content" />}
        data-testid="popup"
        open
        style={{bottom: 12, left: 12}}
      />,
    )
    const popup = screen.getByTestId('popup')
    expect(open('content')).not.toBeNull()
    expect(popup.getAttribute('data-ui')).toBe('Popover')
    expect(popup.style.bottom).toBe('12px')
    expect(popup.style.left).toBe('12px')
    // Not placed by Base UI: no positioner, no inline top/left from floating UI
    expect(popup.closest('[data-ui="PopoverPositioner"]')).toBeNull()
    expect(popup.style.zIndex).not.toBe('')
  })

  test('without a reference, renders nothing until it opens, and is hidden once closed', async () => {
    const {rerender} = render(
      <Popover content={<span data-testid="content" />} open={false} style={{left: 12}} />,
    )
    expect(screen.queryByTestId('content')).toBeNull()

    rerender(<Popover content={<span data-testid="content" />} open style={{left: 12}} />)
    expect(open('content')).not.toBeNull()

    rerender(<Popover content={<span data-testid="content" />} open={false} style={{left: 12}} />)
    await waitFor(() => expect(isHidden(screen.getByTestId('content'))).toBe(true))
  })

  test('renders in place unless `portal` is set, as `@sanity/ui` does', () => {
    render(
      <div data-testid="host">
        <Popover content={<span data-testid="default" />} open>
          <button type="button">in place by default</button>
        </Popover>
        <Popover content={<span data-testid="inline" />} open portal={false}>
          <button type="button">in place</button>
        </Popover>
        <Popover content={<span data-testid="portalled" />} open portal>
          <button type="button">portalled</button>
        </Popover>
      </div>,
    )

    expect(screen.getByTestId('host').contains(screen.getByTestId('default'))).toBe(true)
    expect(screen.getByTestId('host').contains(screen.getByTestId('inline'))).toBe(true)
    expect(screen.getByTestId('host').contains(screen.getByTestId('portalled'))).toBe(false)
  })

  test('carries the scheme and the tone of where it is declared into the portal', () => {
    render(
      <KitProvider scheme="dark">
        <Card tone="caution">
          <Popover content="inherits" data-testid="inherits" open>
            <button type="button">reference</button>
          </Popover>
          <Popover content="own" data-testid="own" open scheme="light" tone="positive">
            <button type="button">other</button>
          </Popover>
        </Card>
      </KitProvider>,
    )

    const inherits = screen.getByTestId('inherits')
    expect(inherits.dataset.scheme).toBe('dark')
    expect(inherits.dataset.tone).toBe('caution')
    for (const className of `${toneClass.caution} ${schemeVars} ${schemeClass.dark}`.split(' ')) {
      expect(inherits.classList.contains(className)).toBe(true)
    }

    const own = screen.getByTestId('own')
    expect(own.dataset.scheme).toBe('light')
    expect(own.dataset.tone).toBe('positive')
    expect(own.classList.contains(schemeClass.dark)).toBe(false)
  })
})
