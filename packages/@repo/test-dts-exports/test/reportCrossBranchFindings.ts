import {
  type Baseline,
  baselinedCrossBranchRules,
  crossBranchProblems,
  type Finding,
} from '../export-rules/baseline'
import {
  contractStatus,
  crossBranchFindings,
  CROSS_BRANCH_RULES,
  readBaseline,
  readBuiltPackage,
} from '../export-rules/check'
import {contractProblem} from '../export-rules/contract'
import {type Major} from '../export-rules/engine'
import {BRANCH_REFS} from '../export-rules/entries'

const RELEASE_CHECK = 'pnpm --filter @repo/test-dts-exports check:export-rules-release'

/**
 * What a release would say about the rules that compare `major` with `otherRef`, in one line: the
 * problems that would block it, or that it would pass while the baseline still lists some of
 * those rules. `undefined` when nothing would block and nothing is baselined.
 */
export function crossBranchReport(
  findings: readonly Finding[],
  baseline: Baseline,
  major: Major,
  otherRef: string,
): string | undefined {
  const rules = CROSS_BRANCH_RULES[major]
  const problems = crossBranchProblems(findings, baseline, rules)
  const baselined = baselinedCrossBranchRules(baseline, rules)
  if (problems.length === 0 && baselined.length === 0) return undefined
  const counts = rules
    .map((rule) => `${rule}: ${findings.filter((finding) => finding.rule === rule).length}`)
    .join(', ')
  const records = (rule: string) =>
    Object.values(baseline[rule] ?? {}).reduce((total, names) => total + names.length, 0)
  const baselinedNote =
    baselined.length > 0
      ? `; baselined for this release: ${baselined.map((rule) => `${rule} (${records(rule)} records)`).join(', ')}`
      : ''
  return problems.length === 0
    ? `Compared with ${otherRef}, a release of ${major} would pass the rules that compare the two majors (${counts}${baselinedNote}).`
    : `Compared with ${otherRef}, a release of ${major} would fail on ${problems.length} problems (${counts}${baselinedNote}). \`${RELEASE_CHECK}\` lists them.`
}

/**
 * Logs how many names break each rule that compares this major with the other major's branch, and
 * whether the two branches' copies of the internals contract disagree.
 * Never fails: those rules depend on both branches, so pull requests only report them and the
 * release check enforces them.
 */
export function reportCrossBranchFindings(major: Major): void {
  let findings
  try {
    findings = crossBranchFindings(readBuiltPackage(), major, BRANCH_REFS.other).findings
  } catch (error) {
    console.warn(
      `Cannot compare with ${BRANCH_REFS.other}: ${error instanceof Error ? error.message : error}`,
    )
    return
  }
  const contractMismatch = contractProblem(contractStatus(), BRANCH_REFS.other)
  if (contractMismatch)
    console.warn(`The internals contract would fail a release: ${contractMismatch}`)
  const report = crossBranchReport(findings, readBaseline(), major, BRANCH_REFS.other)
  if (report) console.warn(report)
}
