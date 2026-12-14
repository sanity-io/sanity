import fs from 'node:fs'
import path from 'node:path'

import {type ShotRecord} from '../shots/capture'
import {readRunShotIds} from '../shots/runIndex'
import {log, median, readJson, round, writeJson} from '../util'
import {compareImages, decodePng, encodePng} from './compare'
import {rectsToMask} from './mask'
import {renderReport} from './report'

export interface ShotDiff {
  id: string
  surface: string
  state: string
  scheme: string
  viewport: string
  status: 'compared' | 'missing-current' | 'missing-reference' | 'error-current' | 'error-reference'
  pixelDiffPct: number | null
  ssim: number | null
  maskedPixelDiffPct: number | null
  maskedSsim: number | null
  maskedFraction: number | null
  sizeMismatch: boolean
  /** The visible text differs: a content or copy change, not only rendering. */
  contentDrift: boolean
}

export interface DiffMetrics {
  shots: number
  pixelDiffPct: number | null
  ssim: number | null
  maskedPixelDiffPct: number | null
  maskedSsim: number | null
}

export interface DiffSummary {
  current: string
  reference: string
  shots: number
  compared: number
  missing: {current: string[]; reference: string[]}
  errored: string[]
  contentDrift: number
  overall: DiffMetrics
  /** Median per surface: the plan's aggregation. */
  surfaces: Record<string, DiffMetrics>
  /** Median of the surface medians, so large surfaces do not dominate. */
  surfaceMedian: DiffMetrics
  worst: Pick<ShotDiff, 'id' | 'maskedPixelDiffPct' | 'maskedSsim' | 'pixelDiffPct'>[]
}

function readRecords(dir: string): Map<string, ShotRecord> {
  const records = new Map<string, ShotRecord>()
  if (!fs.existsSync(dir)) throw new Error(`no shots folder at ${dir}`)
  const runIds = readRunShotIds(dir)
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.json') || file === 'index.json') continue
    const record = readJson<ShotRecord>(path.join(dir, file))
    if (runIds && !runIds.has(record.id)) continue
    records.set(record.id, record)
  }
  return records
}

function metrics(diffs: ShotDiff[]): DiffMetrics {
  const pick = (key: 'pixelDiffPct' | 'ssim' | 'maskedPixelDiffPct' | 'maskedSsim') =>
    round(median(diffs.flatMap((diff) => (diff[key] === null ? [] : [diff[key]]))))
  return {
    shots: diffs.length,
    pixelDiffPct: pick('pixelDiffPct'),
    ssim: pick('ssim'),
    maskedPixelDiffPct: pick('maskedPixelDiffPct'),
    maskedSsim: pick('maskedSsim'),
  }
}

/**
 * Compares two shot folders shot by shot. The text mask is the union of both pages' text boxes,
 * so a font or copy change does not hide a layout or colour difference outside the text.
 */
export async function runDiff({
  current,
  reference,
  outDir,
  only,
}: {
  current: string
  reference: string
  outDir: string
  /** Shot ids to compare; others on either side are ignored (a baseline holds every phase). */
  only?: ReadonlySet<string>
}): Promise<{summary: DiffSummary; diffs: ShotDiff[]}> {
  const currentRecords = readRecords(current)
  const referenceRecords = readRecords(reference)
  const ids = [...new Set([...currentRecords.keys(), ...referenceRecords.keys()])]
    .filter((id) => !only || only.has(id))
    .sort()
  const imagesDir = path.join(outDir, 'images')
  fs.mkdirSync(imagesDir, {recursive: true})
  const diffs: ShotDiff[] = []
  for (const [index, id] of ids.entries()) {
    const a = currentRecords.get(id)
    const b = referenceRecords.get(id)
    const meta = a ?? b!
    const base: ShotDiff = {
      id,
      surface: meta.surface,
      state: meta.state,
      scheme: meta.scheme,
      viewport: meta.viewport,
      status: 'compared',
      pixelDiffPct: null,
      ssim: null,
      maskedPixelDiffPct: null,
      maskedSsim: null,
      maskedFraction: null,
      sizeMismatch: false,
      contentDrift: false,
    }
    if (!a) diffs.push({...base, status: 'missing-current'})
    else if (!b) diffs.push({...base, status: 'missing-reference'})
    else if (a.status !== 'ok') diffs.push({...base, status: 'error-current'})
    else if (b.status !== 'ok') diffs.push({...base, status: 'error-reference'})
    else {
      const first = decodePng(fs.readFileSync(path.join(current, `${id}.png`)))
      const second = decodePng(fs.readFileSync(path.join(reference, `${id}.png`)))
      const width = Math.max(first.width, second.width)
      const height = Math.max(first.height, second.height)
      const mask = rectsToMask(
        [...a.textRects, ...b.textRects, ...a.volatileRects, ...b.volatileRects],
        width,
        height,
      )
      const result = compareImages(first, second, mask)
      fs.writeFileSync(path.join(imagesDir, `${id}.diff.png`), encodePng(result.diff))
      diffs.push({
        ...base,
        pixelDiffPct: round(result.pixelDiffPct),
        ssim: round(result.ssim, 5),
        maskedPixelDiffPct: round(result.maskedPixelDiffPct),
        maskedSsim: round(result.maskedSsim, 5),
        maskedFraction: round(result.maskedFraction),
        sizeMismatch: result.sizeMismatch,
        contentDrift: a.textHash !== b.textHash,
      })
    }
    if ((index + 1) % 25 === 0) log(`[diff ${index + 1}/${ids.length}]`)
  }

  const compared = diffs.filter((diff) => diff.status === 'compared')
  const bySurface = new Map<string, ShotDiff[]>()
  for (const diff of compared)
    bySurface.set(diff.surface, [...(bySurface.get(diff.surface) ?? []), diff])
  const surfaces = Object.fromEntries(
    [...bySurface].map(([surface, list]) => [surface, metrics(list)]),
  )
  const surfaceValues = Object.values(surfaces)
  const ofSurfaces = (key: keyof Omit<DiffMetrics, 'shots'>) =>
    round(median(surfaceValues.flatMap((value) => (value[key] === null ? [] : [value[key]]))))
  const summary: DiffSummary = {
    current,
    reference,
    shots: ids.length,
    compared: compared.length,
    missing: {
      current: diffs.filter((d) => d.status === 'missing-current').map((d) => d.id),
      reference: diffs.filter((d) => d.status === 'missing-reference').map((d) => d.id),
    },
    errored: diffs.filter((d) => d.status.startsWith('error')).map((d) => d.id),
    contentDrift: compared.filter((diff) => diff.contentDrift).length,
    overall: metrics(compared),
    surfaces,
    surfaceMedian: {
      shots: surfaceValues.length,
      pixelDiffPct: ofSurfaces('pixelDiffPct'),
      ssim: ofSurfaces('ssim'),
      maskedPixelDiffPct: ofSurfaces('maskedPixelDiffPct'),
      maskedSsim: ofSurfaces('maskedSsim'),
    },
    worst: compared
      .toSorted((x, y) => (y.maskedPixelDiffPct ?? 0) - (x.maskedPixelDiffPct ?? 0))
      .slice(0, 20)
      .map(({id, maskedPixelDiffPct, maskedSsim, pixelDiffPct}) => ({
        id,
        maskedPixelDiffPct,
        maskedSsim,
        pixelDiffPct,
      })),
  }
  writeJson(path.join(outDir, 'diff.json'), {summary, diffs})
  fs.writeFileSync(
    path.join(outDir, 'index.html'),
    renderReport({summary, diffs, outDir, current, reference}),
  )
  return {summary, diffs}
}
