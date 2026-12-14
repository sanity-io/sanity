/** Plan section 7c: the final score's areas, weights and inputs. */
export interface RubricArea {
  id: string
  title: string
  weight: number
  measuredBy: string
  /** Where the computable part comes from, as `step.summary` paths in summary.json. */
  inputs: string[]
  /** Points the fill script computes; the rest is filled in by hand. */
  computedPoints: number
  method: string
}

export const RUBRIC: RubricArea[] = [
  {
    id: 'fidelity',
    title: 'Visual fidelity to v4 baseline',
    weight: 20,
    measuredBy: 'median masked SSIM / pixel diff per surface, normalised across arms',
    inputs: ['diff.surfaceMedian.maskedSsim', 'diff.surfaceMedian.maskedPixelDiffPct'],
    computedPoints: 20,
    method:
      'mean of masked SSIM relative to the best arm and (100 − masked pixel %) relative to the best arm, × 20',
  },
  {
    id: 'theme',
    title: 'Theme and brand conformance',
    weight: 10,
    measuredBy: 'token-resolution checks, light + dark',
    inputs: ['theme.score'],
    computedPoints: 10,
    method: 'share of sampled style values that resolve to a token, × 10',
  },
  {
    id: 'judge',
    title: 'Blind judge "looks like Sanity" and polish',
    weight: 10,
    measuredBy: 'mean judge score, user-calibrated',
    inputs: [],
    computedPoints: 0,
    method: 'manual: (mean judge score − 1) / 4 × 10',
  },
  {
    id: 'a11y',
    title: 'Accessibility',
    weight: 10,
    measuredBy: 'axe violations (critical ×3, serious ×2), keyboard walks',
    inputs: ['axe.weighted', 'axe.keyboard.*.indicatorVisibleShare'],
    computedPoints: 10,
    method:
      '7 × (best weighted axe + 1) / (weighted axe + 1), + 3 × mean share of focus stops with a visible indicator',
  },
  {
    id: 'firstload',
    title: 'First load and login graph',
    weight: 15,
    measuredBy: 'closure bytes vs baseline, first-load/shell-load pass',
    inputs: ['firstload.closure.brotli', 'firstload.tests'],
    computedPoints: 15,
    method:
      '10 × min(1, baseline brotli bytes / arm brotli bytes) (best arm when no baseline run is given), + 5 if both guard tests pass, else 0 (hard penalty)',
  },
  {
    id: 'bench',
    title: 'Runtime perf (bench)',
    weight: 15,
    measuredBy: '🟢 minus 🔴 across metrics, plus magnitude of LCP/INP/heap change',
    inputs: ['bench.verdicts'],
    computedPoints: 10,
    method:
      '10 × clamp(0.5 + (🟢 − 🔴) / (2 × gated metrics)); ⚪ counts as nothing. The remaining 5 points for magnitude are manual',
  },
  {
    id: 'correctness',
    title: 'Correctness',
    weight: 10,
    measuredBy: 'lint/types, exports, unit/browser/e2e pass rate',
    inputs: [],
    computedPoints: 0,
    method: 'manual: from the lead’s correctness runs',
  },
  {
    id: 'traces',
    title: 'Zero traces and port cost',
    weight: 5,
    measuredBy: 'zero-traces check passes, actual runs and cost vs the section 8 estimate',
    inputs: ['traces.zeroTraces'],
    computedPoints: 3,
    method: '3 if the zero-traces check passes; the 2 cost points are manual',
  },
  {
    id: 'tooling',
    title: 'Agent tooling quality (qualitative)',
    weight: 5,
    measuredBy: 'how often skills, docs and MCP prevented or caused errors, from worker reports',
    inputs: [],
    computedPoints: 0,
    method: 'manual',
  },
]

export function rubricMarkdown(arms: string[], cells?: Record<string, Record<string, string>>) {
  const header = `| Area | Weight | How it's measured | Computed by the harness |${arms.map((arm) => ` ${arm} |`).join('')}`
  const rule = `| --- | --- | --- | --- |${arms.map(() => ' --- |').join('')}`
  const rows = RUBRIC.map(
    (area) =>
      `| ${area.title} | ${area.weight} | ${area.measuredBy} | ${area.computedPoints} pts: ${area.method} |${arms.map((arm) => ` ${cells?.[arm]?.[area.id] ?? ''} |`).join('')}`,
  )
  const total = `| **Total** | 100 | | |${arms.map((arm) => ` ${cells?.[arm]?.total ?? ''} |`).join('')}`
  return [header, rule, ...rows, total].join('\n')
}

const quote = (value: string) => (/[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value)

export function rubricCsv(arms: string[], cells?: Record<string, Record<string, string>>) {
  const lines = [
    ['area', 'title', 'weight', 'computedPoints', 'inputs', 'method', ...arms].map(quote).join(','),
    ...RUBRIC.map((area) =>
      [
        area.id,
        area.title,
        String(area.weight),
        String(area.computedPoints),
        area.inputs.join(' '),
        area.method,
        ...arms.map((arm) => cells?.[arm]?.[area.id] ?? ''),
      ]
        .map(quote)
        .join(','),
    ),
  ]
  return `${lines.join('\n')}\n`
}
