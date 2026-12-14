import {type Page} from 'playwright'

import {decodePng, type RgbaImage} from '../diff/compare'
import {expandPath} from '../manifest/load'
import {type KeyboardWalkDefinition, type Scheme} from '../manifest/types'
import {describeActiveElement, type FocusStop, snapFloatingUi} from '../shots/inPage'
import {newStudioContext, type StudioSession} from '../shots/session'
import {runSteps, settle, waitVisible} from '../shots/steps'
import {errorMessage} from '../util'

export interface WalkStop extends Partial<FocusStop> {
  index: number
  /** No element (or the body) has focus after this press. */
  lost: boolean
  /** Pixels around the element changed when it received focus. */
  indicatorVisible: boolean | null
  changedPixels: number | null
}

export interface WalkResult {
  id: string
  title: string
  scheme: Scheme
  status: 'ok' | 'error'
  error?: string
  stops: WalkStop[]
  summary: {
    presses: number
    uniqueStops: number
    focusVisibleShare: number | null
    indicatorVisibleShare: number | null
    lostFocus: number
    /** Longest run of presses that left focus on the same element (a trap if it is long). */
    longestRepeat: number
  }
}

const PAD = 4

/** Pixels whose colour changed noticeably inside `rect` padded by a few pixels. */
function changedPixelsIn(
  before: RgbaImage,
  after: RgbaImage,
  [x, y, w, h]: [number, number, number, number],
): number {
  const x0 = Math.max(0, x - PAD)
  const y0 = Math.max(0, y - PAD)
  const x1 = Math.min(after.width, x + w + PAD)
  const y1 = Math.min(after.height, y + h + PAD)
  let changed = 0
  for (let row = y0; row < y1; row++) {
    for (let col = x0; col < x1; col++) {
      const i = (row * after.width + col) * 4
      const delta =
        Math.abs(before.data[i] - after.data[i]) +
        Math.abs(before.data[i + 1] - after.data[i + 1]) +
        Math.abs(before.data[i + 2] - after.data[i + 2])
      if (delta > 24) changed++
    }
  }
  return changed
}

async function capture(page: Page): Promise<RgbaImage> {
  return decodePng(await page.screenshot({animations: 'disabled', caret: 'hide', scale: 'css'}))
}

/**
 * Presses Tab through a surface and records each focus stop, whether it matches `:focus-visible`
 * and whether anything visibly changed around it, which is what a keyboard user sees.
 */
export async function runKeyboardWalk(
  session: StudioSession,
  walk: KeyboardWalkDefinition,
  scheme: Scheme,
): Promise<WalkResult> {
  const {context} = await newStudioContext(session, {scheme, viewport: 'desktop'})
  const stops: WalkStop[] = []
  try {
    const page = await context.newPage()
    page.setDefaultTimeout(30_000)
    await page.goto(`${session.studioUrl}${expandPath(session.manifest, walk.path)}`, {
      waitUntil: 'domcontentloaded',
    })
    await waitVisible(page, walk.ready ?? ['[data-testid="studio-navbar"]'])
    await settle(page)
    await runSteps(page, walk.steps)
    const viewport = page.viewportSize()!
    await page.mouse.move(viewport.width - 2, viewport.height - 2)
    await settle(page, {quietMs: 300, timeoutMs: 5000})
    let before = await capture(page)
    for (let index = 0; index < walk.presses; index++) {
      await page.keyboard.press(walk.key ?? 'Tab')
      await settle(page, {quietMs: 150, timeoutMs: 3000})
      await page.evaluate(snapFloatingUi)
      const stop = await page.evaluate(describeActiveElement)
      const after = await capture(page)
      const changed = stop?.rect ? changedPixelsIn(before, after, stop.rect) : null
      stops.push({
        index,
        ...stop,
        lost: stop === null,
        changedPixels: changed,
        // A ring a pixel wide around a 24 px button changes ~100 px; text hover noise is lower
        indicatorVisible: changed === null ? null : changed >= 20,
      })
      before = after
    }
    return {
      id: walk.id,
      title: walk.title,
      scheme,
      status: 'ok',
      stops,
      summary: summarizeWalk(stops),
    }
  } catch (error) {
    return {
      id: walk.id,
      title: walk.title,
      scheme,
      status: 'error',
      error: errorMessage(error),
      stops,
      summary: summarizeWalk(stops),
    }
  } finally {
    await context.close()
  }
}

const share = (list: boolean[]) =>
  list.length === 0 ? null : Math.round((list.filter(Boolean).length / list.length) * 1000) / 1000

export function summarizeWalk(stops: WalkStop[]): WalkResult['summary'] {
  const focused = stops.filter((stop) => !stop.lost)
  let longestRepeat = 0
  let run = 0
  for (let i = 0; i < stops.length; i++) {
    run = i > 0 && stops[i].el && stops[i].el === stops[i - 1].el ? run + 1 : 0
    longestRepeat = Math.max(longestRepeat, run)
  }
  return {
    presses: stops.length,
    uniqueStops: new Set(focused.map((stop) => `${stop.el}|${stop.text}`)).size,
    focusVisibleShare: share(focused.map((stop) => Boolean(stop.focusVisible))),
    indicatorVisibleShare: share(
      focused.flatMap((stop) => (stop.indicatorVisible === null ? [] : [stop.indicatorVisible])),
    ),
    lostFocus: stops.length - focused.length,
    longestRepeat,
  }
}
