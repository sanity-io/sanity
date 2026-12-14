import fs from 'node:fs'
import path from 'node:path'

import {buildBench, buildBenchReferenceConfig, buildPackages} from '../builds'
import {REPO_ROOT} from '../config'
import {runCommand} from '../exec'
import {readJson, round, writeJson} from '../util'
import {type RunContext, type Step} from './types'

/** The bench runs plan section 7a asks for. `ab: false` modes only run absolute. */
export const BENCH_RUNS = [
  {
    id: 'pageload',
    mode: 'pageload',
    scenarios: ['loginReady', 'toolReady', 'singleString'],
    ab: true,
  },
  {
    id: 'interaction',
    mode: 'interaction',
    scenarios: ['singleString', 'recipe', 'article'],
    ab: true,
  },
  {id: 'inp', mode: 'inp', scenarios: ['singleString'], ab: true},
  {id: 'softnav', mode: 'softnav', scenarios: ['softNav'], ab: false},
  {
    id: 'soak',
    mode: 'soak',
    scenarios: ['singleString', 'article'],
    ab: false,
    extra: ['--minutes', '5'],
  },
] as const

type Verdict = 'regression' | 'improvement' | 'neutral' | 'inconclusive'
const EMOJI: Record<Verdict, string> = {
  regression: '🔴',
  improvement: '🟢',
  neutral: '✅',
  inconclusive: '⚪',
}

/** The subset of perf/bench's BenchRunDocument the harness reads. */
interface BenchDocument {
  mode: 'ab' | 'absolute'
  runner: {calibrationMs: number}
  bundle?: {experiment: Record<string, number>; reference?: Record<string, number>}
  scenarios: {
    scenario: string
    mode?: string
    kind: string
    runner?: {calibrationMs: number}
    metrics: {
      label: string
      unit: string
      experiment: {summary: {median: number; p75: number; n: number}}
      reference?: {summary: {median: number; p75: number; n: number}}
      comparison?: {diff: number; lo: number; hi: number; verdict: Verdict}
    }[]
  }[]
}

export interface BenchMetricRow {
  run: string
  scenario: string
  label: string
  unit: string
  median: number
  referenceMedian: number | null
  /** A/B: the bench's own difference estimate and gate. Absolute: the ratio to the baseline's run. */
  diff: number | null
  ci: [number, number] | null
  verdict: Verdict | 'absolute'
  emoji: string
  ratioToBaseline: number | null
}

function rowsFrom(
  run: string,
  document: BenchDocument,
  baseline: BenchDocument | null,
): BenchMetricRow[] {
  const rows: BenchMetricRow[] = []
  for (const scenario of document.scenarios) {
    const baselineScenario = baseline?.scenarios.find(
      (candidate) => candidate.scenario === scenario.scenario && candidate.mode === scenario.mode,
    )
    for (const metric of scenario.metrics) {
      const baselineMetric = baselineScenario?.metrics.find((m) => m.label === metric.label)
      const median = metric.experiment.summary.median
      const baselineMedian = baselineMetric?.experiment.summary.median ?? null
      rows.push({
        run,
        scenario: scenario.scenario,
        label: metric.label,
        unit: metric.unit,
        median: round(median, 2) ?? median,
        referenceMedian: round(metric.reference?.summary.median ?? baselineMedian, 2),
        diff: metric.comparison ? round(metric.comparison.diff, 2) : null,
        ci: metric.comparison
          ? [round(metric.comparison.lo, 2) ?? 0, round(metric.comparison.hi, 2) ?? 0]
          : null,
        verdict: metric.comparison?.verdict ?? 'absolute',
        emoji: metric.comparison ? EMOJI[metric.comparison.verdict] : '–',
        ratioToBaseline:
          !metric.comparison && baselineMedian ? round(median / baselineMedian, 3) : null,
      })
    }
  }
  return rows
}

function benchArgs(args: string[]) {
  return ['pnpm', '--silent', '--filter', 'bench', 'run', 'cli', 'run', ...args]
}

async function bench(context: RunContext, args: string[], logName: string) {
  return runCommand(benchArgs(args), {
    cwd: REPO_ROOT,
    heavy: true,
    logFile: path.join(context.outDir, 'logs', `${logName}.log`),
    dryRun: context.dryRun,
  })
}

/**
 * Wraps perf/bench: the self-test first (same build on both sides must gate neutral), then the
 * pageload, interaction and INP runs A/B against `--reference-dist`, or absolute when there is
 * none (the baseline run), and the absolute-only softnav and soak runs.
 */
export const benchStep: Step = async (context) => {
  const selfTestReference = path.join(REPO_ROOT, 'perf/bench/.reference')
  if (context.referenceDist && path.resolve(context.referenceDist).startsWith(selfTestReference)) {
    throw new Error(
      'the self-test rebuilds perf/bench/.reference/dist: copy the baseline reference dist elsewhere and pass that',
    )
  }
  if (context.referenceDist && !fs.existsSync(path.join(context.referenceDist, 'index.html'))) {
    throw new Error(`no studio build at --reference-dist ${context.referenceDist}`)
  }
  const benchDir = path.join(context.outDir, 'bench')
  fs.mkdirSync(benchDir, {recursive: true})
  if (!context.noBuild) {
    await buildPackages(context)
    await buildBench(context)
  }
  const notes: string[] = []
  const summary: Record<string, unknown> = {
    referenceDist: context.referenceDist,
    mode: context.referenceDist ? 'ab' : 'absolute',
  }

  if (!context.noBuild) await buildBenchReferenceConfig(context)
  const selfTest = await bench(
    context,
    [
      '--scenario',
      'singleString',
      '--reference-dist',
      path.join(REPO_ROOT, 'perf/bench/.reference/dist'),
      '--fail-on-verdict',
      '--json-out',
      path.join(benchDir, 'self-test.json'),
    ],
    'bench-self-test',
  )
  summary.selfTest = {passed: selfTest.code === 0, durationMs: selfTest.durationMs}
  notes.push(
    selfTest.code === 0
      ? 'bench self-test passed (same build on both sides gated neutral or inconclusive)'
      : 'bench self-test FAILED: the harness is not trustworthy on this host, A/B verdicts below are suspect',
  )

  const rows: BenchMetricRow[] = []
  const runs: Record<string, unknown> = {}
  for (const run of BENCH_RUNS) {
    const scenarios = run.scenarios.filter(
      (scenario) => !context.benchScenarios || context.benchScenarios.includes(scenario),
    )
    if (scenarios.length === 0) continue
    const ab = run.ab && Boolean(context.referenceDist)
    const jsonOut = path.join(benchDir, `${run.id}.json`)
    const args = [
      ...scenarios.flatMap((scenario) => ['--scenario', scenario]),
      '--mode',
      run.mode,
      ...('extra' in run ? run.extra : []),
      ...(ab ? ['--reference-dist', context.referenceDist!] : []),
      '--json-out',
      jsonOut,
    ]
    const result = await bench(context, args, `bench-${run.id}`)
    runs[run.id] = {exitCode: result.code, durationMs: result.durationMs, ab}
    if (context.dryRun) continue
    if (!fs.existsSync(jsonOut)) {
      notes.push(
        `bench ${run.id} wrote no result (exit ${result.code}), see logs/bench-${run.id}.log`,
      )
      continue
    }
    const document = readJson<BenchDocument>(jsonOut)
    const baselineFile = context.referenceDir
      ? path.join(context.referenceDir, 'bench', `${run.id}.json`)
      : null
    const baseline =
      !ab && baselineFile && fs.existsSync(baselineFile)
        ? readJson<BenchDocument>(baselineFile)
        : null
    if (baseline) {
      runs[run.id] = {
        ...(runs[run.id] as object),
        calibrationMs: document.runner.calibrationMs,
        baselineCalibrationMs: baseline.runner.calibrationMs,
      }
    }
    rows.push(...rowsFrom(run.id, document, baseline))
  }

  const verdicts = {regression: 0, improvement: 0, neutral: 0, inconclusive: 0}
  for (const row of rows) if (row.verdict !== 'absolute') verdicts[row.verdict]++
  summary.runs = runs
  summary.verdicts = verdicts
  writeJson(path.join(benchDir, 'verdicts.json'), {...summary, rows})
  if (context.dryRun)
    return {status: 'skipped', summary, notes: ['dry run: commands printed, nothing measured']}
  notes.push(
    context.referenceDist
      ? `A/B verdicts: ${verdicts.regression} 🔴, ${verdicts.improvement} 🟢, ${verdicts.neutral} ✅, ${verdicts.inconclusive} ⚪`
      : 'absolute run (no --reference-dist): numbers are this host’s, compare via calibrationMs',
  )
  for (const row of rows.filter((r) => r.verdict === 'regression' || r.verdict === 'improvement')) {
    notes.push(
      `${row.emoji} ${row.run} ${row.scenario} ${row.label}: ${row.diff} ${row.unit} [${row.ci?.join(', ')}]`,
    )
  }
  return {status: selfTest.code === 0 ? 'ok' : 'failed', summary, notes}
}
