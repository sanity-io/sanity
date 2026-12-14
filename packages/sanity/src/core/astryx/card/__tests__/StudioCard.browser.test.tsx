import '@repo/eval-sanity-theme/css/sanity-theme.css'

import * as stylex from '@stylexjs/stylex'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {StudioCard} from '../StudioCard'

function css(element: Element, property: string): string {
  return getComputedStyle(element).getPropertyValue(property)
}

/** Resolves a colour (or any `var()` based value) to what the browser paints. */
function paintedColor(value: string): string {
  const probe = document.createElement('div')
  probe.style.color = value
  document.body.appendChild(probe)
  const resolved = getComputedStyle(probe).color
  probe.remove()
  return resolved
}

const tokenColor = (token: string) => paintedColor(`var(--sanity-color-${token})`)

describe('StudioCard in a browser', () => {
  it.each([
    'default',
    'primary',
    'positive',
    'caution',
    'critical',
    'suggest',
    'transparent',
  ] as const)('paints the surface colours of the %s tone', async (tone) => {
    await render(
      <StudioCard data-testid="card" tone={tone}>
        text
      </StudioCard>,
    )

    const card = page.getByTestId('card').element()
    expect(getComputedStyle(card).backgroundColor).toBe(tokenColor(`surface-${tone}-bg`))
    expect(getComputedStyle(card).color).toBe(tokenColor(`surface-${tone}-fg`))
  })

  it('exposes the card colours to descendants as custom properties', async () => {
    await render(
      <StudioCard data-testid="card" tone="critical">
        <span data-testid="child" style={{color: 'var(--card-muted-fg-color)'}}>
          child
        </span>
      </StudioCard>,
    )

    expect(getComputedStyle(page.getByTestId('child').element()).color).toBe(
      tokenColor('surface-critical-muted-fg'),
    )
    expect(paintedColor(css(page.getByTestId('card').element(), '--card-border-color'))).toBe(
      tokenColor('surface-critical-border'),
    )
  })

  it('a card that inherits paints the colours of the card around it', async () => {
    await render(
      <StudioCard tone="caution">
        <StudioCard data-testid="inner" tone="inherit">
          inner
        </StudioCard>
      </StudioCard>,
    )

    expect(getComputedStyle(page.getByTestId('inner').element()).backgroundColor).toBe(
      tokenColor('surface-caution-bg'),
    )
  })

  it('an interactive card follows the selectable colours on hover and press', async () => {
    await render(
      <StudioCard data-testid="card" as="button" type="button" tone="primary">
        press me
      </StudioCard>,
    )
    const card = page.getByTestId('card').element()

    expect(getComputedStyle(card).backgroundColor).toBe(tokenColor('selectable-primary-enabled-bg'))

    await userEvent.hover(card)
    await expect
      .poll(() => getComputedStyle(card).backgroundColor)
      .toBe(tokenColor('selectable-primary-hovered-bg'))

    await userEvent.unhover(card)
    await expect
      .poll(() => getComputedStyle(card).backgroundColor)
      .toBe(tokenColor('selectable-primary-enabled-bg'))
  })

  it('selected, pressed and disabled paint their own colours', async () => {
    await render(
      <>
        <StudioCard data-testid="selected" as="button" type="button" tone="positive" selected />
        <StudioCard data-testid="pressed" as="button" type="button" tone="positive" pressed />
        <StudioCard data-testid="disabled" as="button" type="button" tone="positive" disabled />
        <StudioCard data-testid="plain-selected" tone="positive" selected />
      </>,
    )

    const bg = (id: string) => getComputedStyle(page.getByTestId(id).element()).backgroundColor
    expect(bg('selected')).toBe(tokenColor('selectable-positive-selected-bg'))
    expect(bg('pressed')).toBe(tokenColor('selectable-positive-pressed-bg'))
    expect(bg('disabled')).toBe(tokenColor('selectable-positive-disabled-bg'))
    expect(bg('plain-selected')).toBe(tokenColor('selectable-positive-selected-bg'))
  })

  it('a selected card keeps its colours while hovered', async () => {
    await render(
      <StudioCard data-testid="card" as="button" type="button" selected>
        selected
      </StudioCard>,
    )
    const card = page.getByTestId('card').element()

    await userEvent.hover(card)

    expect(getComputedStyle(card).backgroundColor).toBe(
      tokenColor('selectable-default-selected-bg'),
    )
  })

  it('draws borders, radius, shadow and padding from the theme scale', async () => {
    await render(
      <StudioCard
        data-testid="card"
        borderTop
        borderBottom
        radius={3}
        shadow={2}
        paddingX={3}
        paddingY={1}
      />,
    )
    const style = getComputedStyle(page.getByTestId('card').element())

    expect(style.borderTopWidth).toBe('1px')
    expect(style.borderBottomWidth).toBe('1px')
    expect(style.borderLeftWidth).toBe('0px')
    expect(style.borderTopColor).toBe(tokenColor('surface-default-border'))
    expect(style.borderRadius).toBe('6px')
    expect(style.boxShadow).not.toBe('none')
    expect(style.paddingLeft).toBe('12px')
    expect(style.paddingRight).toBe('12px')
    expect(style.paddingTop).toBe('4px')
  })

  it('a side can be switched off after border, and on without it', async () => {
    await render(
      <>
        <StudioCard data-testid="all" border />
        <StudioCard data-testid="no-top" border borderTop={false} />
        <StudioCard data-testid="only-left" borderLeft />
      </>,
    )
    const widths = (id: string) => {
      const style = getComputedStyle(page.getByTestId(id).element())
      return [
        style.borderTopWidth,
        style.borderRightWidth,
        style.borderBottomWidth,
        style.borderLeftWidth,
      ]
    }

    expect(widths('all')).toEqual(['1px', '1px', '1px', '1px'])
    expect(widths('no-top')).toEqual(['0px', '1px', '1px', '1px'])
    expect(widths('only-left')).toEqual(['0px', '0px', '0px', '1px'])
  })

  it('responsive padding switches at the theme breakpoints', async () => {
    await render(<StudioCard data-testid="card" padding={[1, 3, 5]} />)
    const card = page.getByTestId('card').element()

    await page.viewport(300, 600)
    await expect.poll(() => getComputedStyle(card).paddingTop).toBe('4px')

    await page.viewport(400, 600)
    await expect.poll(() => getComputedStyle(card).paddingTop).toBe('12px')

    await page.viewport(700, 600)
    await expect.poll(() => getComputedStyle(card).paddingTop).toBe('32px')

    await page.viewport(2500, 900)
    await expect.poll(() => getComputedStyle(card).paddingTop).toBe('32px')
  })

  it('shows the focus ring on keyboard focus only when asked to', async () => {
    await render(
      <>
        <StudioCard data-testid="ring" as="button" type="button" focusRing />
        <StudioCard data-testid="no-ring" as="button" type="button" />
      </>,
    )

    await userEvent.tab()
    expect(document.activeElement).toBe(page.getByTestId('ring').element())
    expect(getComputedStyle(page.getByTestId('ring').element()).boxShadow).toContain('inset')

    await userEvent.tab()
    expect(document.activeElement).toBe(page.getByTestId('no-ring').element())
    expect(getComputedStyle(page.getByTestId('no-ring').element()).boxShadow).toBe('none')
  })

  it('scheme inverts the colours of the subtree', async () => {
    await render(
      <StudioCard data-testid="light" scheme="light">
        <StudioCard data-testid="dark" scheme="dark">
          <StudioCard data-testid="inner">inner</StudioCard>
        </StudioCard>
      </StudioCard>,
    )

    const bg = (id: string) => getComputedStyle(page.getByTestId(id).element()).backgroundColor
    const lightBg = bg('light')
    const darkBg = bg('dark')
    expect(darkBg).not.toBe(lightBg)
    expect(bg('inner')).toBe(darkBg)
    expect(getComputedStyle(page.getByTestId('dark').element()).colorScheme).toBe('dark')
  })

  it('xstyle wins over the styles of the card', async () => {
    const own = stylex.create({override: {borderRadius: '17px'}})
    await render(<StudioCard data-testid="card" radius={2} xstyle={own.override} />)

    expect(getComputedStyle(page.getByTestId('card').element()).borderRadius).toBe('17px')
  })
})
