import {type Browser, type BrowserContext, chromium, type Page} from 'playwright'

import {type Scheme, type StateManifest, type ViewportName} from '../manifest/types'
import {redact, redactError, registerSecret} from '../redact'
import {log} from '../util'
import {determinismInit} from './inPage'

export const CHROME_PATH = process.env.UI_EVAL_CHROME ?? '/usr/bin/google-chrome-stable'

type StorageState = Awaited<ReturnType<BrowserContext['storageState']>>

export interface StudioSession {
  browser: Browser
  studioUrl: string
  manifest: StateManifest
  /** Logged-in storage state. Held in memory only, never written to disk. */
  storageState: StorageState
  close(): Promise<void>
}

export function readToken(): string {
  const token = process.env.STUDIO_AUTH_TOKEN
  if (!token) {
    throw new Error(
      'STUDIO_AUTH_TOKEN is not set. Add it as a Cloud Agent secret; the harness never takes the token as an argument.',
    )
  }
  registerSecret(token)
  return token
}

export async function launchBrowser(): Promise<Browser> {
  return chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--font-render-hinting=none', '--disable-lcd-text', '--force-color-profile=srgb'],
  })
}

/**
 * Log in once through `#token=`: the studio moves the token into localStorage and drops the hash.
 * The URL is checked afterwards so no later step (error, report) can echo it.
 */
export async function openStudioSession(
  manifest: StateManifest,
  studioUrl: string,
): Promise<StudioSession> {
  const token = readToken()
  const browser = await launchBrowser()
  try {
    const context = await browser.newContext({viewport: manifest.viewports.desktop})
    const page = await context.newPage()
    const loginUrl = `${studioUrl}${manifest.workspace}#token=${encodeURIComponent(token)}`
    // A dev server can stall the first load (dependency optimisation reloads the page), so retry
    for (let attempt = 1; ; attempt++) {
      try {
        if (attempt === 1)
          await page.goto(loginUrl, {waitUntil: 'domcontentloaded', timeout: 120_000})
        else await page.reload({waitUntil: 'domcontentloaded', timeout: 120_000})
        await page.locator('[data-testid="studio-navbar"]').waitFor({timeout: 90_000})
        break
      } catch (error) {
        if (attempt >= 3) throw redactError(error)
        log(`login attempt ${attempt} timed out, reloading`)
      }
    }
    if (page.url().includes(token) || page.url().includes('token=')) {
      throw new Error('the studio kept the token in the URL; refusing to continue')
    }
    const storageState = await context.storageState()
    await context.close()
    return {browser, studioUrl, manifest, storageState, close: () => browser.close()}
  } catch (error) {
    await browser.close()
    throw redactError(error)
  }
}

export interface ContextOptions {
  scheme: Scheme
  viewport: ViewportName
  /** Leave mutation endpoints reachable. */
  allowMutations?: boolean
  /** Start without the logged-in storage state. */
  anonymous?: boolean
}

const MUTATION_REQUEST = /\/data\/(mutate|actions)\//
const TELEMETRY_REQUEST = /\/intake\//

export async function newStudioContext(
  session: StudioSession,
  {scheme, viewport, allowMutations = false, anonymous = false}: ContextOptions,
): Promise<{context: BrowserContext; blocked: string[]}> {
  const {manifest} = session
  const context = await session.browser.newContext({
    viewport: manifest.viewports[viewport],
    deviceScaleFactor: 1,
    isMobile: false,
    hasTouch: viewport === 'mobile',
    colorScheme: scheme,
    reducedMotion: 'reduce',
    locale: 'en-US',
    timezoneId: 'UTC',
    storageState: anonymous ? undefined : session.storageState,
  })
  await context.clock.install({time: new Date(manifest.clock)})
  await context.addInitScript(determinismInit, {seed: manifest.seed, scheme})
  const blocked: string[] = []
  await context.route(
    (url) =>
      TELEMETRY_REQUEST.test(url.pathname) ||
      (!allowMutations && MUTATION_REQUEST.test(url.pathname)),
    async (route) => {
      blocked.push(`${route.request().method()} ${new URL(route.request().url()).pathname}`)
      await route.abort('blockedbyclient')
    },
  )
  return {context, blocked}
}

/** A page-relative path for reports: origin, query and hash dropped. */
export function displayPath(page: Page): string {
  try {
    return redact(new URL(page.url()).pathname)
  } catch {
    return ''
  }
}
