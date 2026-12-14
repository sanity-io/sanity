import path from 'node:path'

import {selectShots} from '../manifest/load'
import {captureShots, type ShotRecord} from '../shots/capture'
import {openStudioSession} from '../shots/session'
import {writeJson} from '../util'
import {type RunContext, type Step} from './types'

function shotIndex(records: ShotRecord[]) {
  return records.map(({styleSamples: _styles, textRects: _rects, text: _text, ...rest}) => rest)
}

/** Captures the corpus into `<out>/<dir>`; `shots-repeat` holds the self-diff second pass. */
export async function captureCorpus(context: RunContext, dir: string, axe: boolean) {
  const jobs = selectShots(context.manifest, context.filter)
  if (jobs.length === 0) throw new Error('no states match the filter')
  const session = await openStudioSession(context.manifest, context.studioUrl)
  try {
    const shotsDir = path.join(context.outDir, dir)
    const result = await captureShots(session, jobs, {
      shotsDir,
      axeDir: axe ? path.join(context.outDir, 'a11y', 'axe') : null,
      concurrency: context.concurrency,
      maxStyleSamples: 120,
    })
    writeJson(path.join(shotsDir, 'index.json'), {
      arm: context.arm,
      checkpoint: context.checkpoint,
      manifest: path.relative(process.cwd(), context.manifestPath),
      clock: context.manifest.clock,
      seed: context.manifest.seed,
      durationMs: result.durationMs,
      shots: shotIndex(result.records),
    })
    return result
  } finally {
    await session.close()
  }
}

export const shotsStep: Step = async (context) => {
  const result = await captureCorpus(context, 'shots', true)
  const errors = result.records.filter((record) => record.status === 'error')
  const unstable = result.records.filter((record) => record.status === 'ok' && !record.stable)
  const mutationsBlocked = result.records.filter((record) =>
    record.blockedRequests.some((r) => !r.includes('/intake/')),
  )
  return {
    status: errors.length > 0 ? 'failed' : 'ok',
    summary: {
      shots: result.records.length,
      errors: errors.length,
      unstable: unstable.length,
      captureMs: result.durationMs,
      msPerShot: Math.round(result.durationMs / Math.max(1, result.records.length)),
    },
    notes: [
      `${result.records.length - errors.length}/${result.records.length} shots captured, ${unstable.length} not byte-stable across two captures`,
      ...errors.slice(0, 10).map((record) => `error: ${record.id}: ${record.error}`),
      ...mutationsBlocked
        .slice(0, 5)
        .map(
          (record) =>
            `blocked a mutation request in ${record.id}: ${record.blockedRequests.join(', ')}`,
        ),
    ],
  }
}
