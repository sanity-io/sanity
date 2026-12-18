import {ThemeProvider} from '@sanity/ui'
import {Popover} from '@sanity/ui/popover'
import {buildTheme} from '@sanity/ui/theme'
import {type ReactNode} from 'react'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {StudioStyleScope} from '../GlobalStyle'
import {StudioLayout} from '../StudioLayout'

vi.mock('../studio-components-hooks/useLayoutComponent', () => ({
  useLayoutComponent: () => () => <strong data-testid="layout">Layout</strong>,
}))

const theme = buildTheme()
const MEDIUM = theme.v2?.font.text.weights.medium
const USER_AGENT_BOLD = 700

function renderWithTheme(children: ReactNode) {
  return render(<ThemeProvider theme={theme}>{children}</ThemeProvider>)
}

function weightOf(testId: string) {
  return Number(getComputedStyle(page.getByTestId(testId).element()).fontWeight)
}

describe('StudioStyleScope', () => {
  it('applies to a studio rendered with StudioLayout, outside of Studio', async () => {
    await renderWithTheme(<StudioLayout />)

    await expect.element(page.getByTestId('layout')).toBeVisible()
    expect(weightOf('layout')).toBe(MEDIUM)
  })

  it("applies the studio's base styles to its tree and to what it portals into document.body", async () => {
    expect(MEDIUM).not.toBe(USER_AGENT_BOLD)
    await renderWithTheme(
      <StudioStyleScope>
        <strong data-testid="inside">Studio</strong>
        <Popover open portal content={<strong data-testid="portaled">Popover</strong>}>
          <span>Anchor</span>
        </Popover>
      </StudioStyleScope>,
    )

    await expect.element(page.getByTestId('portaled')).toBeVisible()
    const inlineScope = page.getByTestId('inside').element().parentElement
    const portaledOutsideInlineScope = !inlineScope?.contains(
      page.getByTestId('portaled').element(),
    )
    expect(portaledOutsideInlineScope).toBe(true)
    expect(weightOf('inside')).toBe(MEDIUM)
    expect(weightOf('portaled')).toBe(MEDIUM)
  })

  it('leaves elements outside the studio unstyled', async () => {
    await renderWithTheme(
      <>
        <strong data-testid="outside">Dashboard</strong>
        <StudioStyleScope>
          <strong data-testid="inside">Studio</strong>
        </StudioStyleScope>
      </>,
    )

    await expect.element(page.getByTestId('inside')).toBeVisible()
    expect(weightOf('inside')).toBe(MEDIUM)
    expect(weightOf('outside')).toBe(USER_AGENT_BOLD)
  })

  it('yields to an attribute selector from editor or plugin CSS', async () => {
    await renderWithTheme(
      <>
        <style>{'[data-weight="heavy"] { font-weight: 900; }'}</style>
        <StudioStyleScope>
          <strong data-testid="heavy" data-weight="heavy">
            Editor bold
          </strong>
        </StudioStyleScope>
      </>,
    )

    await expect.element(page.getByTestId('heavy')).toBeVisible()
    expect(weightOf('heavy')).toBe(900)
  })
})
