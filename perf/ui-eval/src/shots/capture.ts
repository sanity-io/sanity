import fs from 'node:fs'
import path from 'node:path'

import {type BrowserContext, type Page} from 'playwright'

import {type AxeRecord, runAxe} from '../a11y/axe'
import {type Rect} from '../diff/mask'
import {expandPath} from '../manifest/load'
import {type Scheme, type ShotJob, type ViewportName} from '../manifest/types'
import {type StyleSample} from '../theme/conformance'
import {errorMessage, log, sha1, writeJson} from '../util'
import {collectSnapshot, snapFloatingUi} from './inPage'
import {displayPath, newStudioContext, type StudioSession} from './session'
import {runSteps, settle, waitVisible} from './steps'

export interface ShotRecord {
  id: string
  surface: string
  state: string
  title: string
  phase: string
  scheme: Scheme
  viewport: ViewportName
  path: string
  status: 'ok' | 'error'
  error?: string
  /** Two consecutive captures were byte-identical. */
  stable: boolean
  attempts: number
  quiet: boolean
  durationMs: number
  blockedRequests: string[]
  textRects: Rect[]
  volatileRects: Rect[]
  textHash: string
  textLength: number
  /** The page's visible text, so a diff can tell content drift from changed copy. */
  text: string
  styleSamples: StyleSample[]
  counts: {elements: number; textRects: number; candidates: number} | null
}

export interface CaptureOptions {
  shotsDir: string
  /** Where per-shot axe results go; `null` skips axe. */
  axeDir: string | null
  concurrency: number
  maxStyleSamples: number
}

export interface CaptureResult {
  records: ShotRecord[]
  durationMs: number
}

const SHOT_OPTIONS = {animations: 'disabled', caret: 'hide', scale: 'css', type: 'png'} as const

async function parkPointer(page: Page) {
  const viewport = page.viewportSize()
  if (viewport) await page.mouse.move(viewport.width - 2, viewport.height - 2)
}

/** Screenshot until two consecutive captures match, up to `maxAttempts` pairs. */
async function stableScreenshot(page: Page, maxAttempts = 3) {
  let previous = await page.screenshot(SHOT_OPTIONS)
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    await page.waitForTimeout(300)
    const next = await page.screenshot(SHOT_OPTIONS)
    if (next.equals(previous)) return {buffer: next, stable: true, attempts: attempt}
    previous = next
    await settle(page, {quietMs: 500, timeoutMs: 5000})
    await page.evaluate(snapFloatingUi)
  }
  return {buffer: previous, stable: false, attempts: maxAttempts}
}

async function resetStorage(page: Page, session: StudioSession, job: ShotJob) {
  const origin = new URL(session.studioUrl).origin
  if (!page.url().startsWith(origin)) return
  const saved =
    job.state.auth === 'anonymous'
      ? undefined
      : session.storageState.origins.find((entry) => entry.origin === origin)
  await page.evaluate(
    ({entries, scheme: colorScheme}) => {
      localStorage.clear()
      sessionStorage.clear()
      for (const {name, value} of entries) localStorage.setItem(name, value)
      localStorage.setItem('sanityStudio:ui:colorScheme', colorScheme)
    },
    {entries: saved?.localStorage ?? [], scheme: job.scheme},
  )
}

async function captureJob(
  page: Page,
  session: StudioSession,
  job: ShotJob,
  blocked: string[],
  options: CaptureOptions,
): Promise<{record: ShotRecord; axe: AxeRecord | null; png: Buffer | null}> {
  const started = performance.now()
  blocked.length = 0
  const base: Omit<ShotRecord, 'status' | 'stable' | 'attempts' | 'quiet' | 'durationMs'> = {
    id: job.id,
    surface: job.surface.id,
    state: job.state.id,
    title: `${job.surface.title}: ${job.state.title}`,
    phase: job.surface.phase,
    scheme: job.scheme,
    viewport: job.viewport,
    path: expandPath(session.manifest, job.state.path),
    blockedRequests: [],
    textRects: [],
    volatileRects: [],
    textHash: '',
    textLength: 0,
    text: '',
    styleSamples: [],
    counts: null,
  }
  try {
    await resetStorage(page, session, job)
    await page.goto(`${session.studioUrl}${base.path}`, {waitUntil: 'domcontentloaded'})
    await waitVisible(page, job.state.ready ?? ['[data-testid="studio-navbar"]'])
    const {quiet} = await settle(page)
    await runSteps(page, job.state.steps)
    if (job.state.expect) await waitVisible(page, job.state.expect, 30_000)
    if (job.state.pointer !== 'keep') await parkPointer(page)
    await settle(page)
    await page.evaluate(snapFloatingUi)
    const shot = await stableScreenshot(page)
    const snapshot = await page.evaluate(collectSnapshot, {
      maxSamples: options.maxStyleSamples,
      volatile: session.manifest.volatile ?? [],
    })
    const axe = options.axeDir && job.state.axe !== false ? await runAxe(page) : null
    return {
      png: shot.buffer,
      axe,
      record: {
        ...base,
        path: displayPath(page),
        status: 'ok',
        stable: shot.stable,
        attempts: shot.attempts,
        quiet,
        durationMs: Math.round(performance.now() - started),
        blockedRequests: [...blocked],
        textRects: snapshot.textRects,
        volatileRects: snapshot.volatileRects,
        textHash: sha1(snapshot.text),
        textLength: snapshot.text.length,
        text: snapshot.text,
        styleSamples: snapshot.styleSamples,
        counts: snapshot.counts,
      },
    }
  } catch (error) {
    let png: Buffer | null = null
    try {
      png = await page.screenshot(SHOT_OPTIONS)
    } catch {
      // The page may be gone
    }
    return {
      png,
      axe: null,
      record: {
        ...base,
        status: 'error',
        error: errorMessage(error),
        stable: false,
        attempts: 0,
        quiet: false,
        durationMs: Math.round(performance.now() - started),
        blockedRequests: [...blocked],
      },
    }
  }
}

/** Takes every job's screenshot, plus its text boxes, style samples and axe results. */
export async function captureShots(
  session: StudioSession,
  jobs: ShotJob[],
  options: CaptureOptions,
): Promise<CaptureResult> {
  const started = performance.now()
  const {shotsDir, axeDir} = options
  fs.mkdirSync(shotsDir, {recursive: true})

  // One context per scheme × viewport × mutation policy keeps the HTTP cache warm across states
  const groups = new Map<string, ShotJob[]>()
  for (const job of jobs) {
    const key = `${job.scheme}-${job.viewport}-${job.state.allowMutations ? 'rw' : 'ro'}-${job.state.auth ?? 'session'}`
    groups.set(key, [...(groups.get(key) ?? []), job])
  }
  const queue = [...groups.values()]
  const records: ShotRecord[] = []
  let done = 0

  async function worker() {
    for (let group = queue.shift(); group; group = queue.shift()) {
      const [first] = group
      let context: BrowserContext | undefined
      try {
        const created = await newStudioContext(session, {
          scheme: first.scheme,
          viewport: first.viewport,
          allowMutations: first.state.allowMutations,
          anonymous: first.state.auth === 'anonymous',
        })
        context = created.context
        const page = await context.newPage()
        page.setDefaultTimeout(30_000)
        for (const job of group) {
          let outcome = await captureJob(page, session, job, created.blocked, options)
          if (outcome.record.status === 'error') {
            log(`[shots] ${job.id} failed (${outcome.record.error?.split('\n')[0]}), retrying once`)
            outcome = await captureJob(page, session, job, created.blocked, options)
          }
          const {record, axe, png} = outcome
          if (png) {
            fs.writeFileSync(
              path.join(shotsDir, record.status === 'ok' ? `${job.id}.png` : `${job.id}.error.png`),
              png,
            )
          }
          writeJson(path.join(shotsDir, `${job.id}.json`), record)
          if (axeDir) {
            // A failed shot or an `axe: false` state writes no result, so an earlier run's must go
            const axePath = path.join(axeDir, `${job.id}.json`)
            fs.rmSync(axePath, {force: true})
            if (axe) writeJson(axePath, axe)
          }
          records.push(record)
          done++
          const flag =
            record.status === 'error' ? `ERROR ${record.error}` : record.stable ? 'ok' : 'unstable'
          log(`[shots ${done}/${jobs.length}] ${job.id} ${flag} (${record.durationMs} ms)`)
        }
      } finally {
        await context?.close()
      }
    }
  }

  await Promise.all(Array.from({length: Math.max(1, options.concurrency)}, () => worker()))
  records.sort((a, b) => a.id.localeCompare(b.id))
  return {records, durationMs: Math.round(performance.now() - started)}
}
