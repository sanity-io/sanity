/**
 * The burn-down baseline: the violations a branch still has, committed per branch as
 * `baseline.json` and written by `generateBaseline.ts`. A violation the file does not list fails,
 * and so does a listed one that no longer happens, so fixes have to shrink the file. Permanent
 * exceptions go in `allowList.ts` instead, with a reason and a ticket.
 */

/** One violation of one rule, whether the rule is the engine's or one major's own (`v6.ts`). */
export interface BaselineRecord {
  readonly rule: string
  readonly entry: string
  readonly name: string
}

/** A violation, with the message that says how to fix it. */
export interface Finding extends BaselineRecord {
  readonly message: string
}

/** What `baseline.json` holds: the names that break each rule, by rule and then by entry, sorted. */
export type Baseline = Readonly<Record<string, Readonly<Record<string, readonly string[]>>>>

export const BASELINE_PATH = 'packages/@repo/test-dts-exports/export-rules/baseline.json'
const GENERATE_BASELINE = 'pnpm --filter @repo/test-dts-exports generate:export-rules-baseline'

const byCodePoint = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

export function toBaseline(records: readonly BaselineRecord[]): Baseline {
  const grouped = new Map<string, Map<string, Set<string>>>()
  for (const {rule, entry, name} of records) {
    const entries = grouped.get(rule) ?? new Map<string, Set<string>>()
    grouped.set(rule, entries)
    entries.set(entry, (entries.get(entry) ?? new Set()).add(name))
  }
  return Object.fromEntries(
    [...grouped.keys()].sort(byCodePoint).map((rule) => {
      const entries = grouped.get(rule)!
      return [
        rule,
        Object.fromEntries(
          [...entries.keys()]
            .sort(byCodePoint)
            .map((entry) => [entry, [...entries.get(entry)!].sort(byCodePoint)]),
        ),
      ]
    }),
  )
}

const keyOf = ({rule, entry, name}: BaselineRecord) => JSON.stringify([rule, entry, name])

/**
 * What breaks the baseline among the rules a test checks, and the one entry when it gives one:
 * findings the baseline does not list, and listed names that no longer break their rule.
 */
export function compareWithBaseline(
  findings: readonly Finding[],
  baseline: Baseline,
  scope: {readonly rules: readonly string[]; readonly entry?: string},
): string[] {
  const inScope = ({rule, entry}: {rule: string; entry: string}) =>
    scope.rules.includes(rule) && (scope.entry === undefined || entry === scope.entry)
  const listed = new Map<string, BaselineRecord>()
  for (const [rule, entries] of Object.entries(baseline)) {
    for (const [entry, names] of Object.entries(entries)) {
      for (const name of names) {
        if (inScope({rule, entry})) listed.set(keyOf({rule, entry, name}), {rule, entry, name})
      }
    }
  }
  const found = new Set(findings.filter(inScope).map(keyOf))
  return [
    ...new Set(
      findings
        .filter((finding) => inScope(finding) && !listed.has(keyOf(finding)))
        .map(({message}) => message),
    ),
    ...[...listed]
      .filter(([key]) => !found.has(key))
      .map(
        ([, {rule, entry, name}]) =>
          `\`${entry}\`: \`${name}\` no longer breaks \`${rule}\`, and ${BASELINE_PATH} still lists it. Shrink the baseline with \`${GENERATE_BASELINE}\`.`,
      ),
  ]
}

/**
 * The rules that compare the two majors that the baseline lists. A branch lists one only to
 * release with its known violations; the release check holds those against the baseline.
 */
export function baselinedCrossBranchRules(
  baseline: Baseline,
  crossBranchRules: readonly string[],
): string[] {
  return crossBranchRules.filter((rule) => rule in baseline)
}

/**
 * What blocks a release among the findings of the rules that compare the two majors: every finding
 * of a rule the baseline does not list, and for a rule it lists, the findings it does not list and
 * the listed names that no longer break the rule.
 */
export function crossBranchProblems(
  findings: readonly Finding[],
  baseline: Baseline,
  crossBranchRules: readonly string[],
): string[] {
  const baselined = baselinedCrossBranchRules(baseline, crossBranchRules)
  return [
    ...findings.filter(({rule}) => !baselined.includes(rule)).map(({message}) => message),
    ...compareWithBaseline(findings, baseline, {rules: baselined}),
  ]
}

/** Rules the baseline lists that the branch does not apply, such as a rule renamed since. */
export function unknownBaselineRules(baseline: Baseline, rules: readonly string[]): string[] {
  return Object.keys(baseline)
    .filter((rule) => !rules.includes(rule))
    .map(
      (rule) =>
        `${BASELINE_PATH} lists \`${rule}\`, which this branch does not apply. Regenerate it with \`${GENERATE_BASELINE}\`.`,
    )
}
