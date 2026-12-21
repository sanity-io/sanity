import {expect, type Page} from '@playwright/test'

import {test} from '../../studio-test'

// The e2e studio is built with the setup of dev/studio-e2e-testing/OLDER_BROWSERS.md, and these
// checks run in every project, the `chrome-120` one included.

test('runs in the browser version the project names', ({browser}, testInfo) => {
  test.skip(testInfo.project.name !== 'chrome-120', 'Only the chrome-120 project pins a version')
  expect(browser.version()).toMatch(/^120\./)
})

test('has the APIs the older browsers polyfills provide', async ({page}) => {
  await page.goto('/')
  await expect(page.getByTestId('studio-navbar')).toBeVisible()
  expect(
    await page.evaluate(() => ({
      segmenter: typeof Intl.Segmenter,
      urlPattern: typeof URLPattern,
      abortSignalAny: typeof AbortSignal.any,
    })),
  ).toEqual({segmenter: 'function', urlPattern: 'function', abortSignalAny: 'function'})
})

test('reloads without crashing on cached stylesheets', async ({page}) => {
  // Chrome 117 to 121 crashes when reusing a cached stylesheet that has a `@starting-style` rule
  // outside `@supports` (crbug.com/1508254). Reloading exercises the memory-cache reuse path.
  await page.goto('/content')
  await expect(page.getByTestId('studio-navbar')).toBeVisible()
  for (let i = 0; i < 3; i++) {
    await page.reload()
    await expect(page.getByTestId('studio-navbar')).toBeVisible()
  }
})

for (const [scheme, system] of [
  ['dark', 'light'],
  ['light', 'dark'],
] as const) {
  test(`a ${scheme} appearance renders ${scheme} when the system prefers ${system}`, async ({
    page,
  }) => {
    await page.emulateMedia({colorScheme: system})
    await page.addInitScript((value) => {
      localStorage.setItem('sanityStudio:ui:colorScheme', value)
    }, scheme)
    await page.goto('/')
    await expect(page.getByTestId('studio-navbar')).toBeVisible()
    // The page background comes from `light-dark()`, which the build lowers for browsers without it
    await expect.poll(() => bodyScheme(page)).toBe(scheme)
  })
}

function bodyScheme(page: Page): Promise<'light' | 'dark' | 'transparent'> {
  return page.evaluate(() => {
    const [r, g, b, a = 1] = getComputedStyle(document.body)
      .backgroundColor.match(/[\d.]+/g)!
      .map(Number)
    if (a === 0) return 'transparent'
    return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128 ? 'dark' : 'light'
  })
}
