import {expect} from '@playwright/test'

import {expectToastText} from '../../helpers/toast'
import {test} from '../../studio-test'

const TEXT = 'The document was successfully deleted'
const TOAST = `<div role="alert" style="position:fixed;bottom:16px;right:16px;padding:12px"><span>${TEXT}</span></div>`

test.describe('expectToastText', () => {
  test('ignores a 1px copy hidden by clip-path that appears after the toast', async ({page}) => {
    await page.setContent(`<body>${TOAST}</body>`)
    await page.evaluate((text) => {
      setTimeout(() => {
        const copy = document.createElement('div')
        copy.setAttribute('aria-live', 'polite')
        copy.style.cssText = 'position:fixed;width:1px;height:1px;clip-path:inset(50%)'
        copy.textContent = text
        document.body.append(copy)
      }, 100)
    }, TEXT)
    await page.waitForTimeout(200)
    await expect(page.getByText(TEXT).filter({visible: true})).toHaveCount(2)
    await expectToastText(page, TEXT)
  })

  test('ignores a visually hidden copy clipped to an empty rect', async ({page}) => {
    await page.setContent(
      `<body>${TOAST}<div role="status" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">${TEXT}</div></body>`,
    )
    await expectToastText(page, TEXT)
  })

  test('counts a toast that itself sits in a live region', async ({page}) => {
    await page.setContent(
      `<body><section role="status" aria-live="polite" style="position:fixed;bottom:16px;right:16px">${TOAST}</section></body>`,
    )
    await expectToastText(page, TEXT)
  })

  test('fails when only a screen-reader copy is present', async ({page}) => {
    await page.setContent(
      `<body><div aria-live="polite" style="position:fixed;width:1px;height:1px;clip-path:inset(50%)">${TEXT}</div></body>`,
    )
    await expect(expectToastText(page, TEXT, {timeout: 1_000})).rejects.toThrow()
  })

  test('fails when two visible toasts have the text', async ({page}) => {
    await page.setContent(`<body>${TOAST}<p>${TEXT}</p></body>`)
    await expect(expectToastText(page, TEXT, {timeout: 1_000})).rejects.toThrow()
  })
})
