import fs from 'node:fs'
import path from 'node:path'

import {type AxeRecord, summarizeAxe} from '../a11y/axe'
import {runKeyboardWalk, type WalkResult} from '../a11y/keyboard'
import {type Scheme} from '../manifest/types'
import {readRunShotIds} from '../shots/runIndex'
import {openStudioSession} from '../shots/session'
import {log, readJson, writeJson} from '../util'
import {type Step} from './types'

/**
 * Summarises the axe results the shots step recorded for every state, then walks the keyboard
 * through the navbar, a document form and overlays in both schemes.
 */
export const axeStep: Step = async (context) => {
  const axeDir = path.join(context.outDir, 'a11y', 'axe')
  const runIds = readRunShotIds(path.join(context.outDir, 'shots'))
  const records: AxeRecord[] = fs.existsSync(axeDir)
    ? fs
        .readdirSync(axeDir)
        .filter((file) => file.endsWith('.json'))
        .filter((file) => !runIds || runIds.has(path.basename(file, '.json')))
        .map((file) => readJson<AxeRecord>(path.join(axeDir, file)))
    : []
  const axe = summarizeAxe(records)
  const scanned = records.length > 0

  const walks = context.manifest.keyboardWalks.filter((walk) => context.phases.includes(walk.phase))
  const schemes: Scheme[] = context.filter.schemes ?? ['light', 'dark']
  const results: WalkResult[] = []
  if (walks.length > 0) {
    const session = await openStudioSession(context.manifest, context.studioUrl)
    try {
      for (const walk of walks) {
        for (const scheme of schemes) {
          const result = await runKeyboardWalk(session, walk, scheme)
          writeJson(
            path.join(context.outDir, 'a11y', 'keyboard', `${walk.id}--${scheme}.json`),
            result,
          )
          log(`[keyboard] ${walk.id} ${scheme}: ${result.status} ${JSON.stringify(result.summary)}`)
          results.push(result)
        }
      }
    } finally {
      await session.close()
    }
  }
  const keyboard = Object.fromEntries(
    results.map((result) => [`${result.id}--${result.scheme}`, result.summary]),
  )
  writeJson(path.join(context.outDir, 'a11y', 'summary.json'), {axe, keyboard})
  const errors = results.filter((result) => result.status === 'error')
  return {
    status: errors.length > 0 || !scanned ? 'failed' : 'ok',
    summary: {
      statesScanned: axe.states,
      violations: axe.violations,
      nodes: axe.nodes,
      // A run without axe records must not read as zero violations in the rubric
      weighted: scanned ? axe.weighted : null,
      keyboard,
    },
    notes: [
      !scanned
        ? 'no axe results: run the shots step first'
        : `axe on ${axe.states} states: ${axe.violations.critical} critical, ${axe.violations.serious} serious, ${axe.violations.moderate} moderate, ${axe.violations.minor} minor (weighted ${axe.weighted})`,
      ...Object.entries(axe.byRule)
        .toSorted(([, a], [, b]) => b.states - a.states)
        .slice(0, 5)
        .map(
          ([rule, info]) =>
            `axe ${rule} (${info.impact}): ${info.states} states, ${info.nodes} nodes`,
        ),
      ...errors.map(
        (result) => `keyboard walk ${result.id} ${result.scheme} failed: ${result.error}`,
      ),
    ],
  }
}
