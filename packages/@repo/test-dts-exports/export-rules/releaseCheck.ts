/**
 * Prints GO or NO-GO for releasing this branch as far as its exports go, and exits non-zero on
 * NO-GO. On top of what pull requests check, a release has to pass the rules that compare this
 * major with the other major's branch (`BRANCH_REFS.other` in `entries.ts`, so fetch it first).
 * The violations `baseline.json` lists are known and being burned down, so they are counted but do
 * not block; anything else does. A rule that compares the two majors blocks on every finding unless
 * the baseline lists it, and the output says which ones it lists. Build `sanity` first.
 */
import {
  type Baseline,
  baselinedCrossBranchRules,
  compareWithBaseline,
  crossBranchProblems,
  unknownBaselineRules,
} from './baseline'
import {
  baselineRules,
  branchFindings,
  CROSS_BRANCH_RULES,
  crossBranchFindings,
  contractStatus,
  readBaseline,
  readBuiltPackage,
} from './check'
import {contractProblem} from './contract'
import {BRANCH_REFS, MAJOR} from './entries'

function count(baseline: Baseline, rule: string): number {
  return Object.values(baseline[rule] ?? {}).reduce((total, names) => total + names.length, 0)
}

function check(): {problems: string[]; baselined: string[]} {
  const built = readBuiltPackage()
  const baseline = readBaseline()
  const {shared, major} = branchFindings(built, MAJOR, BRANCH_REFS.own)
  const crossBranch = crossBranchFindings(built, MAJOR, BRANCH_REFS.other)
  const crossBranchRules = CROSS_BRANCH_RULES[MAJOR]
  const baselinedRules = baselinedCrossBranchRules(baseline, crossBranchRules)
  const baselined = baselinedRules.map((rule) => `${rule} (${count(baseline, rule)} records)`)

  console.log(`Export rules release check for ${MAJOR}, against ${BRANCH_REFS.other}`)
  console.log(
    '\nRules that compare the two majors (they block a release unless baseline.json lists them):',
  )
  for (const rule of crossBranchRules) {
    const found = crossBranch.findings.filter((finding) => finding.rule === rule).length
    const note = baselinedRules.includes(rule)
      ? `, baselined for this release: baseline.json holds ${count(baseline, rule)} records, which do not block`
      : ''
    console.log(`  ${rule}: ${found}${note}`)
  }
  if (baselined.length > 0) {
    console.log(
      `\nBaselined on ${MAJOR} for this release: ${baselined.join(', ')}. Those violations are known, not fixed.`,
    )
  }
  const contract = contractStatus()
  const contractMismatch = contractProblem(contract, BRANCH_REFS.other)
  console.log(`\nInternals contract: ${contract}`)
  console.log('\nKnown violations in baseline.json (they do not block):')
  for (const rule of baselineRules(MAJOR)) console.log(`  ${rule}: ${count(baseline, rule)}`)

  return {
    problems: [
      ...unknownBaselineRules(baseline, [...baselineRules(MAJOR), ...crossBranchRules]),
      ...compareWithBaseline([...shared.findings, ...major.findings], baseline, {
        rules: baselineRules(MAJOR),
      }),
      ...shared.staleAllowListNames,
      ...major.staleAllowListNames,
      ...crossBranch.staleAllowListNames,
      ...crossBranchProblems(crossBranch.findings, baseline, crossBranchRules),
      ...(contractMismatch ? [contractMismatch] : []),
    ],
    baselined,
  }
}

let result: {problems: string[]; baselined: string[]}
try {
  result = check()
} catch (error) {
  result = {problems: [error instanceof Error ? error.message : String(error)], baselined: []}
}
if (result.problems.length > 0) {
  console.log(
    `\nNO-GO: ${result.problems.length} problems\n${result.problems.map((p) => `- ${p}`).join('\n')}`,
  )
  process.exitCode = 1
} else if (result.baselined.length > 0) {
  console.log(`\nGO, with ${result.baselined.join(', ')} still baselined for this release`)
} else {
  console.log('\nGO')
}
