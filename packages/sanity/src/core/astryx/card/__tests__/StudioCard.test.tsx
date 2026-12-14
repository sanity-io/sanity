import * as stylex from '@stylexjs/stylex'
import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {type ReactNode, useRef} from 'react'
import {describe, expect, test, vi} from 'vitest'

import {useStudioCardTone} from '../cardTone'
import {StudioCard} from '../StudioCard'

function ToneReader() {
  const {tone, scheme} = useStudioCardTone()
  return <output data-testid="reader">{`${tone}:${scheme ?? 'none'}`}</output>
}

const extra = stylex.create({
  fancy: {opacity: 0.5},
})

describe('StudioCard element', () => {
  test('renders a div with the data attributes of the v4 card', () => {
    render(<StudioCard data-testid="card">content</StudioCard>)

    const card = screen.getByTestId('card')
    expect(card.tagName).toBe('DIV')
    expect(card).toHaveAttribute('data-ui', 'Card')
    expect(card).toHaveAttribute('data-tone', 'default')
    expect(card).toHaveAttribute('data-as', 'div')
    expect(card).not.toHaveAttribute('data-selected')
    expect(card).not.toHaveAttribute('data-pressed')
    expect(card).toHaveTextContent('content')
  })

  test('renders the element in `as` and passes element attributes through', async () => {
    const onClick = vi.fn()
    render(
      <StudioCard
        as="button"
        type="button"
        aria-label="Open"
        data-custom="yes"
        id="the-card"
        onClick={onClick}
      />,
    )

    const card = screen.getByRole('button', {name: 'Open'})
    expect(card).toHaveAttribute('data-custom', 'yes')
    expect(card).toHaveAttribute('id', 'the-card')
    expect(card).toHaveAttribute('data-as', 'button')
    await userEvent.click(card)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  test('renders a component in `as` and hands it the element props', () => {
    function Custom({
      children,
      ...rest
    }: {
      'children'?: ReactNode
      'data-testid'?: string
      'className'?: string
    }) {
      return (
        <section {...rest} data-custom="true">
          {children}
        </section>
      )
    }
    render(
      <StudioCard as={Custom} tone="primary" data-testid="card">
        child
      </StudioCard>,
    )

    const card = screen.getByTestId('card')
    expect(card.tagName).toBe('SECTION')
    expect(card).toHaveAttribute('data-custom', 'true')
    expect(card).toHaveAttribute('data-ui', 'Card')
    expect(card).not.toHaveAttribute('data-as')
    expect(card.className).not.toBe('')
  })

  test('forwards the ref to the element', () => {
    const captured: {element: HTMLDivElement | null} = {element: null}
    render(
      <StudioCard
        ref={(node: HTMLDivElement | null) => {
          captured.element = node
        }}
        data-testid="card"
      />,
    )

    expect(captured.element).toBe(screen.getByTestId('card'))
  })

  test('merges className, style and xstyle', () => {
    render(
      <StudioCard
        data-testid="card"
        className="mine"
        style={{marginTop: 4}}
        xstyle={extra.fancy}
        radius={[1, 2]}
      />,
    )

    const card = screen.getByTestId('card')
    expect(card.classList.contains('mine')).toBe(true)
    expect(card.style.marginTop).toBe('4px')
    expect(card.style.getPropertyValue('--studio-card-radius-1')).toBe('var(--sanity-radius-2)')
    expect(card.className.split(' ').length).toBeGreaterThan(3)
  })

  test('responsive props that do not change need no inline style', () => {
    render(<StudioCard data-testid="card" padding={3} radius={[2, 2]} shadow={1} />)

    expect(screen.getByTestId('card')).not.toHaveAttribute('style')
  })

  test('has no inline style in the common case', () => {
    render(<StudioCard data-testid="card" tone="critical" border padding={3} />)

    expect(screen.getByTestId('card')).not.toHaveAttribute('style')
  })
})

describe('StudioCard tone', () => {
  test('data-tone is the tone', () => {
    render(
      <>
        <StudioCard data-testid="a" tone="caution" />
        <StudioCard data-testid="b" tone="neutral" />
        <StudioCard data-testid="c" tone="transparent" />
      </>,
    )

    expect(screen.getByTestId('a')).toHaveAttribute('data-tone', 'caution')
    expect(screen.getByTestId('b')).toHaveAttribute('data-tone', 'neutral')
    expect(screen.getByTestId('c')).toHaveAttribute('data-tone', 'transparent')
  })

  test('inherit takes the tone of the nearest card, and nests', () => {
    render(
      <StudioCard tone="critical">
        <StudioCard data-testid="inner" tone="inherit">
          <StudioCard data-testid="innermost" tone="inherit" />
        </StudioCard>
      </StudioCard>,
    )

    expect(screen.getByTestId('inner')).toHaveAttribute('data-tone', 'critical')
    expect(screen.getByTestId('innermost')).toHaveAttribute('data-tone', 'critical')
  })

  test('inherit outside any card is the default tone', () => {
    render(<StudioCard data-testid="card" tone="inherit" />)

    expect(screen.getByTestId('card')).toHaveAttribute('data-tone', 'default')
  })

  test('an explicit tone replaces the inherited one for descendants', () => {
    render(
      <StudioCard tone="critical">
        <StudioCard tone="positive">
          <ToneReader />
        </StudioCard>
      </StudioCard>,
    )

    expect(screen.getByTestId('reader')).toHaveTextContent('positive:none')
  })

  test('an inheriting card declares fewer colour classes than a toned one', () => {
    render(
      <>
        <StudioCard data-testid="toned" tone="primary" />
        <StudioCard data-testid="inheriting" tone="inherit" />
      </>,
    )

    const classes = (id: string) => screen.getByTestId(id).className.split(' ').length
    expect(classes('inheriting')).toBeLessThan(classes('toned'))
  })

  test('selectable colours add classes only for interactive or flagged cards', () => {
    render(
      <>
        <StudioCard data-testid="plain" tone="primary" />
        <StudioCard data-testid="button" as="button" tone="primary" />
        <StudioCard data-testid="selected" tone="primary" selected />
      </>,
    )

    // The selectable colours replace the plain card's colour declarations, so the class lists
    // differ without necessarily growing
    const classes = (id: string) => screen.getByTestId(id).className.split(' ').toSorted()
    expect(classes('button')).not.toEqual(classes('plain'))
    expect(classes('selected')).not.toEqual(classes('plain'))
  })
})

describe('StudioCard state', () => {
  test('selected and pressed set data attributes', () => {
    render(<StudioCard data-testid="card" selected pressed />)

    const card = screen.getByTestId('card')
    expect(card).toHaveAttribute('data-selected')
    expect(card).toHaveAttribute('data-pressed')
  })

  test('a disabled button gets the native disabled attribute', async () => {
    const onClick = vi.fn()
    render(<StudioCard as="button" disabled onClick={onClick} data-testid="card" />)

    const card = screen.getByTestId('card')
    expect(card).toBeDisabled()
    expect(card).not.toHaveAttribute('data-disabled')
    await userEvent.click(card)
    expect(onClick).not.toHaveBeenCalled()
  })

  test.each(['a', 'div'] as const)('a disabled %s is marked with aria-disabled', (as) => {
    render(<StudioCard as={as} disabled data-testid="card" />)

    const card = screen.getByTestId('card')
    expect(card).toHaveAttribute('aria-disabled', 'true')
    expect(card).toHaveAttribute('data-disabled')
    expect(card).not.toHaveAttribute('disabled')
  })

  test('an enabled card has no disabled markers', () => {
    render(<StudioCard as="button" data-testid="card" />)

    const card = screen.getByTestId('card')
    expect(card).not.toBeDisabled()
    expect(card).not.toHaveAttribute('aria-disabled')
  })
})

describe('StudioCard scheme', () => {
  test('wraps the card in a Theme of the requested mode and sets data-scheme', () => {
    render(
      <StudioCard data-testid="card" scheme="dark">
        <ToneReader />
      </StudioCard>,
    )

    const card = screen.getByTestId('card')
    expect(card).toHaveAttribute('data-scheme', 'dark')
    expect(card.closest('[data-astryx-theme]')).toHaveAttribute('data-theme', 'dark')
    expect(screen.getByTestId('reader')).toHaveTextContent('default:dark')
  })

  test('descendants inherit the scheme, and can switch it back', () => {
    render(
      <StudioCard scheme="dark">
        <StudioCard data-testid="inherits" />
        <StudioCard data-testid="switched" scheme="light" />
      </StudioCard>,
    )

    expect(screen.getByTestId('inherits')).toHaveAttribute('data-scheme', 'dark')
    expect(screen.getByTestId('switched')).toHaveAttribute('data-scheme', 'light')
  })

  test('without a scheme the card adds no Theme and no data-scheme', () => {
    const {container} = render(<StudioCard data-testid="card" />)

    expect(screen.getByTestId('card')).not.toHaveAttribute('data-scheme')
    expect(container.querySelector('[data-astryx-theme]')).toBeNull()
  })
})

describe('StudioCard borders', () => {
  function borderClasses(props: Record<string, boolean>) {
    render(<StudioCard data-testid="card" {...props} />)
    return screen.getByTestId('card').className
  }

  test('border draws all four sides', () => {
    const none = borderClasses({})
    document.body.innerHTML = ''
    const all = borderClasses({border: true})

    expect(all.split(' ').length).toBeGreaterThan(none.split(' ').length)
  })

  test('a side can be switched off again after border', () => {
    function classList(props: Record<string, boolean>) {
      const {unmount} = render(<StudioCard data-testid="card" {...props} />)
      const classes = screen.getByTestId('card').className.split(' ').toSorted()
      unmount()
      return classes
    }

    // The off style replaces the top width of `border`, so the list changes without growing
    expect(classList({border: true, borderTop: false})).not.toEqual(classList({border: true}))
  })

  test('single borders add one side each', () => {
    function countStyles(props: Record<string, boolean>) {
      const {unmount} = render(<StudioCard data-testid="card" {...props} />)
      const count = screen.getByTestId('card').className.split(' ').length
      unmount()
      return count
    }

    expect(countStyles({borderTop: true, borderBottom: true})).toBeGreaterThan(
      countStyles({borderTop: true}),
    )
  })
})

describe('StudioCard ref usage', () => {
  test('works with a ref object', async () => {
    function Harness() {
      const ref = useRef<HTMLDivElement>(null)
      return (
        <StudioCard
          ref={ref}
          data-testid="card"
          onClick={() => ref.current?.setAttribute('data-clicked', '')}
        />
      )
    }
    render(<Harness />)

    await userEvent.click(screen.getByTestId('card'))

    expect(screen.getByTestId('card')).toHaveAttribute('data-clicked')
  })
})
