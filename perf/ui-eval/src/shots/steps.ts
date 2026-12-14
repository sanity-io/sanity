import {type Page} from 'playwright'

import {type Selector, type Step} from '../manifest/types'
import {waitForDomQuiet} from './inPage'

const STEP_TIMEOUT = 30_000

export async function waitVisible(page: Page, selectors: Selector[], timeout = 120_000) {
  for (const selector of selectors) {
    // Closed overlays and collapsed fields keep hidden copies in the DOM, so match any visible one
    await page
      .locator(selector)
      .filter({visible: true})
      .first()
      .waitFor({state: 'visible', timeout})
  }
}

export async function settle(page: Page, {quietMs = 500, timeoutMs = 10_000} = {}) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  return page.evaluate(waitForDomQuiet, {quietMs, timeoutMs})
}

export async function runSteps(page: Page, steps: Step[] = []) {
  for (const step of steps) {
    if ('click' in step) {
      await page
        .locator(step.click)
        .nth(step.nth ?? 0)
        .click({timeout: STEP_TIMEOUT})
    } else if ('hover' in step) {
      await page
        .locator(step.hover)
        .nth(step.nth ?? 0)
        .hover({timeout: STEP_TIMEOUT})
    } else if ('focus' in step) {
      // A key press first puts Chromium in keyboard modality, so `:focus-visible` applies
      await page.keyboard.press('Shift')
      await page
        .locator(step.focus)
        .nth(step.nth ?? 0)
        .focus({timeout: STEP_TIMEOUT})
    } else if ('press' in step) {
      for (let i = 0; i < (step.times ?? 1); i++) await page.keyboard.press(step.press)
    } else if ('fill' in step) {
      await page.locator(step.fill).first().fill(step.text, {timeout: STEP_TIMEOUT})
    } else if ('waitFor' in step) {
      await page
        .locator(step.waitFor)
        .first()
        .waitFor({state: step.state ?? 'visible', timeout: STEP_TIMEOUT})
    } else if ('scroll' in step) {
      await page
        .locator(step.scroll)
        .first()
        .evaluate((el, y) => el.scrollTo({top: y, behavior: 'instant'}), step.y)
    } else if ('waitMs' in step) {
      await page.waitForTimeout(step.waitMs)
    } else {
      const unreachable: never = step
      throw new Error(`unknown step ${JSON.stringify(unreachable)}`)
    }
    await settle(page, {quietMs: 250, timeoutMs: 5000})
  }
}
