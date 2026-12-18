import {ThemeProvider} from '@sanity/ui'
import {Popover} from '@sanity/ui/popover'
import {buildTheme} from '@sanity/ui/theme'
import {type ReactNode, useEffect} from 'react'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {StudioRootPortal, StudioStyleScope} from '../GlobalStyle'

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
  it("portals overlays into the studio's root, with the studio's strong weight", async () => {
    expect(MEDIUM).not.toBe(USER_AGENT_BOLD)
    await renderWithTheme(
      <div data-sanity-studio="" data-testid="studio-root">
        <StudioStyleScope>
          <strong data-testid="inside">Studio</strong>
          <Popover open portal content={<strong data-testid="portaled">Popover</strong>}>
            <span>Anchor</span>
          </Popover>
        </StudioStyleScope>
      </div>,
    )

    await expect.element(page.getByTestId('portaled')).toBeVisible()
    expect(
      page.getByTestId('studio-root').element().contains(page.getByTestId('portaled').element()),
    ).toBe(true)
    expect(weightOf('inside')).toBe(MEDIUM)
    expect(weightOf('portaled')).toBe(MEDIUM)
  })

  it('sets the strong weight inside the standalone #sanity element', async () => {
    await renderWithTheme(
      <div id="sanity">
        <StudioStyleScope>
          <strong data-testid="inside">Studio</strong>
        </StudioStyleScope>
      </div>,
    )

    await expect.element(page.getByTestId('inside')).toBeVisible()
    expect(weightOf('inside')).toBe(MEDIUM)
  })

  it('keeps the browser strong weight outside the data-sanity-studio element', async () => {
    await renderWithTheme(
      <>
        <strong data-testid="outside">Dashboard</strong>
        <div data-sanity-studio="">
          <StudioStyleScope>
            <strong data-testid="inside">Studio</strong>
          </StudioStyleScope>
        </div>
      </>,
    )

    await expect.element(page.getByTestId('inside')).toBeVisible()
    expect(weightOf('inside')).toBe(MEDIUM)
    expect(weightOf('outside')).toBe(USER_AGENT_BOLD)
  })

  it('keeps the browser strong weight in studio content outside the scope', async () => {
    await renderWithTheme(
      <div data-sanity-studio="">
        <strong data-testid="loading">Loading</strong>
        <StudioStyleScope>
          <strong data-testid="inside">Studio</strong>
        </StudioStyleScope>
      </div>,
    )

    await expect.element(page.getByTestId('inside')).toBeVisible()
    expect(weightOf('inside')).toBe(MEDIUM)
    expect(weightOf('loading')).toBe(USER_AGENT_BOLD)
  })

  it('yields to an attribute selector from editor or plugin CSS', async () => {
    await renderWithTheme(
      <>
        <style>{'[data-weight="heavy"] { font-weight: 900; }'}</style>
        <div data-sanity-studio="">
          <StudioStyleScope>
            <strong data-testid="heavy" data-weight="heavy">
              Editor bold
            </strong>
          </StudioStyleScope>
        </div>
      </>,
    )

    await expect.element(page.getByTestId('heavy')).toBeVisible()
    expect(weightOf('heavy')).toBe(900)
  })
})

describe('StudioRootPortal', () => {
  it('mounts a root-portaled overlay that is open on mount once, with the studio strong weight', async () => {
    const onMount = vi.fn()
    function Overlay() {
      useEffect(() => {
        onMount()
      }, [])

      return <strong data-testid="overlay">Media Library</strong>
    }

    await renderWithTheme(
      <div data-sanity-studio="">
        <StudioStyleScope>
          <StudioRootPortal>
            <Popover open portal content={<Overlay />}>
              <span>Anchor</span>
            </Popover>
          </StudioRootPortal>
        </StudioStyleScope>
      </div>,
    )

    await expect.element(page.getByTestId('overlay')).toBeVisible()
    expect(weightOf('overlay')).toBe(MEDIUM)
    expect(onMount).toHaveBeenCalledTimes(1)
  })
})
