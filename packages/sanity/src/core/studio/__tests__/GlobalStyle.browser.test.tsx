import {configure} from '@chromatic-com/vitest'
import {Card, ThemeProvider} from '@sanity/ui'
import {buildTheme} from '@sanity/ui/theme'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {GlobalStyle} from '../GlobalStyle'
import {
  bgColorVar,
  borderColorVar,
  GLOBAL_STYLES_ATTRIBUTE,
  mutedFgColorVar,
  resizerImageVar,
  selectionColorVar,
  textFontFamilyVar,
  textMediumWeightVar,
} from '../globalStyles'

configure({disableAutoSnapshot: true})

const theme = buildTheme()
const VAR_NAMES = [
  resizerImageVar,
  borderColorVar,
  mutedFgColorVar,
  selectionColorVar,
  bgColorVar,
  textFontFamilyVar,
  textMediumWeightVar,
]

function GlobalStyleHarness({scheme}: {scheme: 'dark' | 'light'}) {
  return (
    <ThemeProvider scheme={scheme} theme={theme}>
      <GlobalStyle />
      <Card
        as="main"
        data-testid="global-style-harness"
        id="sanity"
        tone="default"
        style={{height: 320, overflow: 'auto', padding: 24}}
      >
        <div style={{height: 480}}>
          <h1>Studio global styles</h1>
          <p>
            Theme values stay dynamic while <strong>Panda CSS</strong> owns the global selectors.
          </p>
          <div
            data-testid="background-probe"
            style={{
              backgroundColor: `var(${bgColorVar})`,
              height: 80,
              width: 240,
            }}
          />
          <textarea aria-label="Resizable field" defaultValue="Resize handle and scrollbar" />
        </div>
      </Card>
    </ThemeProvider>
  )
}

function rootBackgroundColor() {
  return getComputedStyle(document.documentElement).backgroundColor
}

describe('GlobalStyle', () => {
  it('applies extracted global rules and updates their theme variables', async () => {
    const {rerender} = await render(<GlobalStyleHarness scheme="light" />)

    await expect.element(page.getByTestId('global-style-harness')).toBeVisible()
    await expect
      .poll(() => document.documentElement.hasAttribute(GLOBAL_STYLES_ATTRIBUTE))
      .toBe(true)

    const lightBackground = rootBackgroundColor()
    const backgroundProbe = page.getByTestId('background-probe').element()
    expect(lightBackground).toBe(getComputedStyle(backgroundProbe).backgroundColor)
    expect(getComputedStyle(document.body).scrollbarGutter).toBe('stable')

    for (const name of VAR_NAMES) {
      expect(document.documentElement.style.getPropertyValue(name)).not.toBe('')
    }

    const strong = page.getByText('Panda CSS', {exact: true}).element()
    expect(getComputedStyle(strong).fontWeight).toBe(
      document.documentElement.style.getPropertyValue(textMediumWeightVar),
    )

    await rerender(<GlobalStyleHarness scheme="dark" />)
    await expect.poll(rootBackgroundColor).not.toBe(lightBackground)
    expect(rootBackgroundColor()).toBe(getComputedStyle(backgroundProbe).backgroundColor)
  })
})
