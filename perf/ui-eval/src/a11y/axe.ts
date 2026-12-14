import {AxeBuilder} from '@axe-core/playwright'
import {type Page} from 'playwright'

export const IMPACTS = ['critical', 'serious', 'moderate', 'minor'] as const
export type Impact = (typeof IMPACTS)[number]

export interface AxeViolation {
  id: string
  impact: Impact | null
  help: string
  nodes: number
  targets: string[]
}

export interface AxeRecord {
  violations: AxeViolation[]
  passes: number
  incomplete: number
}

export async function runAxe(page: Page): Promise<AxeRecord> {
  const results = await new AxeBuilder({page}).analyze()
  return {
    violations: results.violations.map((violation) => ({
      id: violation.id,
      impact: (violation.impact as Impact | undefined) ?? null,
      help: violation.help,
      nodes: violation.nodes.length,
      targets: violation.nodes.slice(0, 5).map((node) => node.target.join(' ')),
    })),
    passes: results.passes.length,
    incomplete: results.incomplete.length,
  }
}

export interface AxeSummary {
  states: number
  /** Rule violations (one per rule per state) by impact. */
  violations: Record<Impact | 'unknown', number>
  /** Offending nodes by impact. */
  nodes: Record<Impact | 'unknown', number>
  /** Plan 7c weighting: critical ×3 + serious ×2. */
  weighted: number
  byRule: Record<string, {impact: Impact | null; states: number; nodes: number; help: string}>
}

const emptyCounts = () => ({critical: 0, serious: 0, moderate: 0, minor: 0, unknown: 0})

export function summarizeAxe(records: AxeRecord[]): AxeSummary {
  const summary: AxeSummary = {
    states: records.length,
    violations: emptyCounts(),
    nodes: emptyCounts(),
    weighted: 0,
    byRule: {},
  }
  for (const record of records) {
    for (const violation of record.violations) {
      const impact = violation.impact ?? 'unknown'
      summary.violations[impact]++
      summary.nodes[impact] += violation.nodes
      const rule = (summary.byRule[violation.id] ??= {
        impact: violation.impact,
        states: 0,
        nodes: 0,
        help: violation.help,
      })
      rule.states++
      rule.nodes += violation.nodes
    }
  }
  summary.weighted = summary.violations.critical * 3 + summary.violations.serious * 2
  return summary
}
