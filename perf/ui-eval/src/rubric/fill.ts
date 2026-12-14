import fs from 'node:fs'
import path from 'node:path'

import {readJson, round, writeJson} from '../util'
import {RUBRIC, rubricCsv, rubricMarkdown} from './template'

interface RunSummary {
  arm: string
  checkpoint: string
  steps: Record<string, {status: string; summary: Record<string, unknown>} | undefined>
}

export interface RubricInputs {
  arm: string
  checkpoint: string
  maskedSsim: number | null
  maskedPixelDiffPct: number | null
  themeScore: number | null
  axeWeighted: number | null
  keyboardIndicatorShare: number | null
  closureBrotli: number | null
  guardTestsPass: boolean | null
  verdicts: {regression: number; improvement: number; neutral: number; inconclusive: number} | null
  zeroTraces: boolean | null
}

const num = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : null)

export function rubricInputs(run: RunSummary): RubricInputs {
  const step = (name: string) => run.steps[name]?.summary ?? {}
  const diff = step('diff') as {surfaceMedian?: {maskedSsim?: number; maskedPixelDiffPct?: number}}
  const axe = step('axe') as {
    weighted?: number
    keyboard?: Record<string, {indicatorVisibleShare?: number | null}>
  }
  const shares = Object.values(axe.keyboard ?? {}).flatMap((walk) =>
    num(walk.indicatorVisibleShare) === null ? [] : [walk.indicatorVisibleShare as number],
  )
  const firstload = step('firstload') as {
    closure?: {brotli?: number}
    tests?: Record<string, boolean>
  }
  const tests = Object.values(firstload.tests ?? {})
  const bench = step('bench') as {verdicts?: RubricInputs['verdicts']; mode?: string}
  return {
    arm: run.arm,
    checkpoint: run.checkpoint,
    maskedSsim: num(diff.surfaceMedian?.maskedSsim),
    maskedPixelDiffPct: num(diff.surfaceMedian?.maskedPixelDiffPct),
    themeScore: num(step('theme').score),
    axeWeighted: num(axe.weighted),
    keyboardIndicatorShare: shares.length
      ? shares.reduce((a, b) => a + b, 0) / shares.length
      : null,
    closureBrotli: num(firstload.closure?.brotli),
    guardTestsPass: tests.length ? tests.every(Boolean) : null,
    verdicts: bench.mode === 'ab' ? (bench.verdicts ?? null) : null,
    zeroTraces:
      typeof step('traces').zeroTraces === 'boolean'
        ? (step('traces').zeroTraces as boolean)
        : null,
  }
}

const clamp = (value: number) => Math.min(1, Math.max(0, value))

function best(values: (number | null)[], pick: 'max' | 'min') {
  const present = values.filter((value): value is number => value !== null)
  if (present.length === 0) return null
  return pick === 'max' ? Math.max(...present) : Math.min(...present)
}

/** Computable points per area, normalised across the scored arms (the baseline is not scored). */
export function scoreArms(inputs: RubricInputs[], baseline: RubricInputs | null) {
  const bestSsim = best(
    inputs.map((i) => i.maskedSsim),
    'max',
  )
  const bestPixels = best(
    inputs.map((i) => (i.maskedPixelDiffPct === null ? null : 100 - i.maskedPixelDiffPct)),
    'max',
  )
  const bestAxe = best(
    inputs.map((i) => i.axeWeighted),
    'min',
  )
  const referenceBytes =
    baseline?.closureBrotli ??
    best(
      inputs.map((i) => i.closureBrotli),
      'min',
    )

  return Object.fromEntries(
    inputs.map((input) => {
      const points: Record<string, number | null> = {}
      points.fidelity =
        input.maskedSsim !== null && input.maskedPixelDiffPct !== null && bestSsim && bestPixels
          ? 20 * ((input.maskedSsim / bestSsim + (100 - input.maskedPixelDiffPct) / bestPixels) / 2)
          : null
      points.theme = input.themeScore === null ? null : 10 * input.themeScore
      points.a11y =
        input.axeWeighted === null || bestAxe === null
          ? null
          : 7 * ((bestAxe + 1) / (input.axeWeighted + 1)) + 3 * (input.keyboardIndicatorShare ?? 0)
      points.firstload =
        input.closureBrotli === null || referenceBytes === null
          ? null
          : 10 * Math.min(1, referenceBytes / input.closureBrotli) + (input.guardTestsPass ? 5 : 0)
      if (input.verdicts) {
        const gated = Object.values(input.verdicts).reduce((a, b) => a + b, 0)
        points.bench =
          10 *
          clamp(
            0.5 +
              (input.verdicts.improvement - input.verdicts.regression) / (2 * Math.max(1, gated)),
          )
      } else points.bench = null
      points.traces = input.zeroTraces === null ? null : input.zeroTraces ? 3 : 0
      for (const key of Object.keys(points)) points[key] = round(points[key], 2)
      return [input.arm, points]
    }),
  )
}

/**
 * Reads the summary.json of each run folder and writes the rubric with every computable cell
 * filled. A run whose arm is `base` (or checkpoint `base`) is the baseline: it is not scored, its
 * closure bytes are what the arms' first-load bytes are compared against.
 */
export function fillRubric(runDirs: string[], outDir: string): string[] {
  const runs = runDirs.map((dir) => readJson<RunSummary>(path.join(dir, 'summary.json')))
  const inputs = runs.map(rubricInputs)
  const baseline =
    inputs.find((input) => input.arm === 'base' || input.checkpoint === 'base') ?? null
  const scored = inputs.filter((input) => input !== baseline)
  const points = scoreArms(scored, baseline)
  const arms = scored.map((input) => input.arm)
  const cells: Record<string, Record<string, string>> = {}
  for (const arm of arms) {
    cells[arm] = {}
    let total = 0
    for (const area of RUBRIC) {
      const value = points[arm][area.id]
      if (area.computedPoints === 0) cells[arm][area.id] = `_manual_ / ${area.weight}`
      else if (value === null || value === undefined) cells[arm][area.id] = `– (no input)`
      else {
        total += value
        cells[arm][area.id] =
          area.computedPoints < area.weight
            ? `${value} / ${area.computedPoints} + _manual_`
            : `${value}`
      }
    }
    cells[arm].total = `${round(total, 2)} computed`
  }
  fs.mkdirSync(outDir, {recursive: true})
  const files = ['rubric.json', 'rubric.csv', 'rubric.md'].map((file) => path.join(outDir, file))
  writeJson(files[0], {areas: RUBRIC, baseline, inputs: scored, points})
  fs.writeFileSync(files[1], rubricCsv(arms, cells))
  fs.writeFileSync(
    files[2],
    `# Rubric (plan section 7c)\n\n${baseline ? `Baseline: ${baseline.arm} (${baseline.checkpoint}).` : 'No baseline run given: first-load bytes are compared with the best arm.'} Cells marked _manual_ are filled in by hand.\n\n${rubricMarkdown(arms, cells)}\n`,
  )
  return files
}

export function writeRubricTemplate(outDir: string): string[] {
  fs.mkdirSync(outDir, {recursive: true})
  const arms = ['astryx', 'stylex-uisdk', 'panda-baseui', 'ui5']
  const files = ['rubric.template.json', 'rubric.template.csv', 'rubric.template.md'].map((file) =>
    path.join(outDir, file),
  )
  writeJson(files[0], {areas: RUBRIC, arms})
  fs.writeFileSync(files[1], rubricCsv(arms))
  fs.writeFileSync(files[2], `# Rubric template (plan section 7c)\n\n${rubricMarkdown(arms)}\n`)
  return files
}
