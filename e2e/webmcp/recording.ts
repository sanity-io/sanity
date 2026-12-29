import {execFile} from 'node:child_process'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {setTimeout as sleep} from 'node:timers/promises'
import {promisify} from 'node:util'

import {type Page} from '@playwright/test'

import {type PageToolClient} from './mcpClient'

const PAUSE_MS = 2500
const PANEL_ID = 'webmcp-recording-log'

export interface Recording {
  videoDir: string
  attach: (page: Page) => Promise<void>
  log: (line: string) => void
  /** Pauses around each call, so that a viewer can follow it. */
  slowDown: (tools: PageToolClient) => PageToolClient
  save: (page: Page) => Promise<void>
}

/** Records the Studio page with the MCP traffic drawn over it. The panel only exists in the video. */
export const createRecording = (outputPath: string): Recording => {
  const videoDir = mkdtempSync(path.join(tmpdir(), 'webmcp-recording-'))
  const pending: Promise<void>[] = []
  let attachedPage: Page | undefined

  return {
    videoDir,
    attach: async (page) => {
      attachedPage = page
      await page.evaluate((id) => {
        const panel = document.createElement('pre')
        panel.id = id
        panel.textContent = 'MCP client (separate process, over stdio)\n'
        panel.style.cssText =
          'position:fixed;left:16px;right:16px;bottom:16px;height:230px;overflow:hidden;margin:0;padding:14px;z-index:2147483647;pointer-events:none;background:#101216f2;color:#d7f7dc;font:14px/1.45 monospace;white-space:pre-wrap;word-break:break-all;border-radius:8px;display:flex;flex-direction:column;justify-content:flex-end'
        document.body.append(panel)
      }, PANEL_ID)
    },
    log: (line) => {
      if (!attachedPage || attachedPage.isClosed()) {
        return
      }
      pending.push(
        attachedPage.evaluate(
          ([id, text]) => {
            const entry = document.createElement('div')
            entry.textContent = text
            document.getElementById(id)?.append(entry)
          },
          [PANEL_ID, line.length > 420 ? `${line.slice(0, 420)}...` : line],
        ),
      )
    },
    slowDown: (tools) => ({
      listTools: tools.listTools,
      callTool: async (name, input) => {
        await sleep(PAUSE_MS)
        const result = await tools.callTool(name, input)
        await sleep(PAUSE_MS)
        return result
      },
    }),
    save: async (page) => {
      await Promise.all(pending)
      attachedPage = undefined
      await page.close()
      const source = await page.video()?.path()
      if (!source) {
        throw new Error('Playwright recorded no video')
      }
      const encoding = '-c:v libx264 -pix_fmt yuv420p -movflags +faststart'.split(' ')
      await promisify(execFile)('ffmpeg', ['-y', '-i', source, ...encoding, outputPath])
      console.log(`Recording   ${outputPath}`)
    },
  }
}
