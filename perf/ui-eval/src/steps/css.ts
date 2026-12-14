import fs from 'node:fs'
import path from 'node:path'

import {buildPackages, buildTestStudio} from '../builds'
import {REPO_ROOT} from '../config'
import {compressedSizes} from '../perf/closure'
import {installStyleCensus, readStyleCensus, type StyleCensus} from '../perf/styleCensus'
import {newStudioContext, openStudioSession} from '../shots/session'
import {settle} from '../shots/steps'
import {formatBytes, log, median, writeJson} from '../util'
import {type Step} from './types'

const CSS_ROOTS = ['packages/sanity/lib', 'packages/sanity/dist', 'dev/test-studio/dist']
const TOOL_READY = '[data-testid^="pane-item-"]'
const RUNS = 3

function cssFiles(root: string): string[] {
  const absolute = path.join(REPO_ROOT, root)
  if (!fs.existsSync(absolute)) return []
  return fs
    .readdirSync(absolute, {recursive: true, encoding: 'utf8'})
    .filter((file) => file.endsWith('.css'))
    .map((file) => path.join(root, file))
}

function emittedCss() {
  const roots = Object.fromEntries(
    CSS_ROOTS.map((root) => {
      const files = cssFiles(root).map((file) => ({
        file,
        ...compressedSizes(fs.readFileSync(path.join(REPO_ROOT, file))),
      }))
      return [
        root,
        {
          present: fs.existsSync(path.join(REPO_ROOT, root)),
          files,
          raw: files.reduce((sum, file) => sum + file.raw, 0),
          gzip: files.reduce((sum, file) => sum + file.gzip, 0),
          brotli: files.reduce((sum, file) => sum + file.brotli, 0),
        },
      ]
    }),
  )
  return roots
}

/**
 * Emitted CSS of the `sanity` builds and the test studio build, and the CSS the running studio
 * inserts at runtime between navigation and toolReady (and once it is quiet).
 */
export const cssStep: Step = async (context) => {
  if (!context.noBuild) {
    await buildPackages(context)
    await buildTestStudio(context)
  }
  const emitted = emittedCss()

  const runs: {toolReady: StyleCensus; quiet: StyleCensus; toolReadyMs: number}[] = []
  if (!context.dryRun) {
    const session = await openStudioSession(context.manifest, context.studioUrl)
    try {
      for (let run = 0; run < RUNS; run++) {
        const {context: browserContext} = await newStudioContext(session, {
          scheme: 'light',
          viewport: 'desktop',
        })
        try {
          await browserContext.addInitScript(installStyleCensus)
          const page = await browserContext.newPage()
          const started = Date.now()
          await page.goto(`${context.studioUrl}${context.manifest.workspace}/structure`, {
            waitUntil: 'domcontentloaded',
          })
          await page.locator(TOOL_READY).first().waitFor({timeout: 120_000})
          const toolReadyMs = Date.now() - started
          const toolReady = await page.evaluate(readStyleCensus)
          await settle(page, {quietMs: 1000, timeoutMs: 15_000})
          const quiet = await page.evaluate(readStyleCensus)
          runs.push({toolReady, quiet, toolReadyMs})
          log(`[css] run ${run + 1}: ${JSON.stringify(toolReady)}`)
        } finally {
          await browserContext.close()
        }
      }
    } finally {
      await session.close()
    }
  }
  const medianOf = (pick: (run: (typeof runs)[number]) => number) => median(runs.map(pick))
  const runtime = runs.length
    ? {
        studioUrl: context.studioUrl,
        runs: runs.length,
        toolReady: {
          styleElements: medianOf((r) => r.toolReady.styleElements),
          styleTextBytes: medianOf((r) => r.toolReady.styleTextBytes),
          insertRuleCalls: medianOf((r) => r.toolReady.insertRuleCalls),
          insertRuleBytes: medianOf((r) => r.toolReady.insertRuleBytes),
          replaceBytes: medianOf((r) => r.toolReady.replaceBytes),
          readableRules: medianOf((r) => r.toolReady.readableRules),
        },
        quiet: {
          styleElements: medianOf((r) => r.quiet.styleElements),
          styleTextBytes: medianOf((r) => r.quiet.styleTextBytes),
          insertRuleCalls: medianOf((r) => r.quiet.insertRuleCalls),
          insertRuleBytes: medianOf((r) => r.quiet.insertRuleBytes),
          readableRules: medianOf((r) => r.quiet.readableRules),
        },
      }
    : null
  writeJson(path.join(context.outDir, 'css', 'css.json'), {emitted, runtime, runs})
  const summary = {
    emitted: Object.fromEntries(
      Object.entries(emitted).map(([root, value]) => [
        root,
        value.present ? {files: value.files.length, raw: value.raw, gzip: value.gzip} : null,
      ]),
    ),
    runtime: runtime && {toolReady: runtime.toolReady, quiet: runtime.quiet},
  }
  return {
    status: context.dryRun ? 'skipped' : 'ok',
    summary,
    notes: [
      ...Object.entries(emitted).map(([root, value]) =>
        value.present
          ? `${root}: ${value.files.length} CSS files, ${formatBytes(value.raw)} raw, ${formatBytes(value.gzip)} gzip`
          : `${root}: not built`,
      ),
      ...(runtime
        ? [
            `runtime until toolReady (median of ${runtime.runs}): ${runtime.toolReady.styleElements} <style> elements, ${formatBytes(runtime.toolReady.styleTextBytes ?? 0)} style text, ${runtime.toolReady.insertRuleCalls} insertRule calls (${formatBytes(runtime.toolReady.insertRuleBytes ?? 0)})`,
          ]
        : []),
    ],
  }
}
