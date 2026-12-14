import path from 'node:path'

import {buildSanityLib} from '../builds'
import {formatMs, writeJson} from '../util'
import {type Step} from './types'

/** Wall time (excluding the wait for the heavy lock) and peak memory of the `sanity` build. */
export const buildStep: Step = async (context) => {
  if (context.noBuild)
    return {status: 'skipped', summary: {}, notes: ['--no-build: build cost not measured']}
  const result = await buildSanityLib(context)
  const summary = {
    command: result.command,
    durationMs: result.durationMs,
    lockWaitMs: result.lockWaitMs,
    peakTreeRssMb: result.peakTreeRssMb,
    peakProcessRssMb: result.peakProcessRssMb,
  }
  writeJson(path.join(context.outDir, 'build', 'build.json'), summary)
  if (context.dryRun) return {status: 'skipped', summary, notes: ['dry run']}
  return {
    status: 'ok',
    summary,
    notes: [
      `packages/sanity build: ${formatMs(result.durationMs)}, peak ${result.peakTreeRssMb} MiB across the process tree (largest process ${result.peakProcessRssMb} MiB)`,
    ],
  }
}
