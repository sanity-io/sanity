import fs from 'node:fs'
import path from 'node:path'

import {runDiff} from '../diff/run'
import {selectShots} from '../manifest/load'
import {captureCorpus} from './shots'
import {type Step} from './types'

export const diffStep: Step = async (context) => {
  const shots = path.join(context.outDir, 'shots')
  if (!fs.existsSync(shots))
    throw new Error('no shots/ in the output folder: run the shots step first')
  const summary: Record<string, unknown> = {}
  const notes: string[] = []
  const only = new Set(selectShots(context.manifest, context.filter).map((job) => job.id))

  if (context.selfDiff) {
    await captureCorpus(context, 'shots-repeat', false)
    const self = await runDiff({
      current: shots,
      reference: path.join(context.outDir, 'shots-repeat'),
      outDir: path.join(context.outDir, 'diff-self'),
      only,
    })
    summary.noiseFloor = {
      overall: self.summary.overall,
      max: {
        pixelDiffPct: Math.max(0, ...self.diffs.map((diff) => diff.pixelDiffPct ?? 0)),
        maskedPixelDiffPct: Math.max(0, ...self.diffs.map((diff) => diff.maskedPixelDiffPct ?? 0)),
        minSsim: Math.min(1, ...self.diffs.map((diff) => diff.ssim ?? 1)),
      },
      nonZeroShots: self.diffs
        .filter((diff) => (diff.pixelDiffPct ?? 0) > 0)
        .map((diff) => diff.id),
    }
    notes.push(
      `self-diff noise floor: median ${self.summary.overall.pixelDiffPct}% pixels, ${self.diffs.filter((d) => (d.pixelDiffPct ?? 0) > 0).length}/${self.summary.compared} shots differ (report diff-self/index.html)`,
    )
  }

  if (context.referenceDir) {
    const reference = path.join(context.referenceDir, 'shots')
    const result = await runDiff({
      current: shots,
      reference,
      outDir: path.join(context.outDir, 'diff'),
      only,
    })
    summary.reference = context.referenceDir
    summary.overall = result.summary.overall
    summary.surfaceMedian = result.summary.surfaceMedian
    summary.contentDrift = result.summary.contentDrift
    summary.missing = result.summary.missing
    summary.worst = result.summary.worst.slice(0, 5)
    notes.push(
      `against the reference: median ${result.summary.surfaceMedian.maskedPixelDiffPct}% pixels differ outside text, masked SSIM ${result.summary.surfaceMedian.maskedSsim} (median of surface medians; report diff/index.html)`,
    )
    if (result.summary.contentDrift > 0) {
      notes.push(
        `${result.summary.contentDrift} shots show different text than the reference (content drift or copy changes)`,
      )
    }
  }

  if (!context.selfDiff && !context.referenceDir) {
    return {
      status: 'skipped',
      summary,
      notes: ['nothing to diff: pass --reference and/or --self-diff'],
    }
  }
  return {status: 'ok', summary, notes}
}
