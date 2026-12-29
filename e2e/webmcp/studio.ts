import {spawn} from 'node:child_process'
import {createServer} from 'node:net'
import path from 'node:path'
import {setTimeout as sleep} from 'node:timers/promises'

import {type Browser, type BrowserContext, chromium, type Page} from '@playwright/test'

import {PROJECT_ID, readToken, STUDIO_ORIGIN} from './config'

const REPO_ROOT = path.resolve(import.meta.dirname, '../..')
const SERVER_TIMEOUT_MS = 180_000
const VIEWPORT = {width: 1440, height: 900}

const isStudioUp = async (): Promise<boolean> => {
  try {
    return (await fetch(STUDIO_ORIGIN, {signal: AbortSignal.timeout(5000)})).ok
  } catch {
    return false
  }
}

/** Reuses a running dev server, or starts one. The returned function stops only what it started. */
export const ensureStudio = async (): Promise<() => void> => {
  if (await isStudioUp()) {
    return () => {}
  }
  const server = spawn('pnpm', ['--filter', 'sanity-test-studio', 'dev'], {
    cwd: REPO_ROOT,
    detached: true,
    stdio: 'ignore',
  })
  const stop = () => {
    if (server.pid !== undefined && server.exitCode === null) {
      process.kill(-server.pid, 'SIGTERM')
    }
  }
  const deadline = Date.now() + SERVER_TIMEOUT_MS
  while (!(await isStudioUp())) {
    if (server.exitCode !== null || Date.now() > deadline) {
      stop()
      throw new Error('test-studio did not start. Build the packages first: `pnpm build`')
    }
    await sleep(1000)
  }
  return stop
}

const getFreePort = (): Promise<number> =>
  new Promise((resolve, reject) => {
    const server = createServer()
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      server.close(() =>
        typeof address === 'object' && address !== null
          ? resolve(address.port)
          : reject(new Error('Could not find a free port')),
      )
    })
  })

export interface StudioBrowser {
  browser: Browser
  context: BrowserContext
  debuggingUrl: string
}

/** A context that is signed in to the Studio. */
export const createStudioContext = async (
  browser: Browser,
  videoDir?: string,
): Promise<BrowserContext> => {
  const context = await browser.newContext({
    viewport: VIEWPORT,
    recordVideo: videoDir ? {dir: videoDir, size: VIEWPORT} : undefined,
    storageState: {
      cookies: [],
      origins: [
        {
          origin: STUDIO_ORIGIN,
          localStorage: [
            {
              name: `__studio_auth_token_${PROJECT_ID}`,
              value: JSON.stringify({token: readToken(), time: new Date().toISOString()}),
            },
          ],
        },
      ],
    },
  })
  // `tsx` wraps named functions in this helper, which init scripts would not find in the page
  await context.addInitScript('globalThis.__name = (value) => value')
  return context
}

export const launchStudioBrowser = async (options: {
  headed: boolean
  videoDir?: string
}): Promise<StudioBrowser> => {
  const port = await getFreePort()
  const browser = await chromium.launch({
    // Full Chromium in both modes: Playwright's default headless shell is a different build
    channel: 'chromium',
    headless: !options.headed,
    // Playwright would exit the process on a signal, before the test documents are deleted
    handleSIGINT: false,
    handleSIGTERM: false,
    handleSIGHUP: false,
    args: ['--enable-features=WebMCP', `--remote-debugging-port=${port}`],
  })
  const context = await createStudioContext(browser, options.videoDir)
  return {browser, context, debuggingUrl: `http://127.0.0.1:${port}`}
}

export const openDocument = async (
  context: BrowserContext,
  workspacePath: string,
  documentId: string,
): Promise<Page> => {
  const page = await context.newPage()
  await page.goto(`${STUDIO_ORIGIN}${workspacePath}/intent/edit/id=${documentId};type=author/`, {
    timeout: SERVER_TIMEOUT_MS,
  })
  await getNameInput(page).waitFor({state: 'visible', timeout: SERVER_TIMEOUT_MS})
  return page
}

export const getNameInput = (page: Page) =>
  page.getByTestId('field-name').getByTestId('string-input')
