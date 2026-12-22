/**
 * Prints GO or NO-GO for releasing this branch as far as its exports go, and exits non-zero on
 * NO-GO. On top of what pull requests check, a release has to pass the rules that compare this
 * major with the other major's branch (`BRANCH_REFS.other` in `entries.ts`, so fetch it first).
 * The violations `baseline.json` lists are known and being burned down, so they are counted but do
 * not block; anything else does. Build `sanity` first.
 */
import {type Baseline, compareWithBaseline, unknownBaselineRules} from './baseline'
import {
  baselineRules,
  branchFindings,
  CROSS_BRANCH_RULES,
  crossBranchFindings,
  contractStatus,
  readBaseline,
  readBuiltPackage,
  UNEXEMPTED_RULES,
} from './check'
import {contractProblem} from './contract'
import {BRANCH_REFS, MAJOR} from './entries'

function count(baseline: Baseline, rule: string): number {
  return Object.values(baseline[rule] ?? {}).reduce((total, names) => total + names.length, 0)
}

function check(): string[] {
  const built = readBuiltPackage()
  const baseline = readBaseline()
  const {shared, major} = branchFindings(built, MAJOR, BRANCH_REFS.own)
  const crossBranch = crossBranchFindings(built, MAJOR, BRANCH_REFS.other)

  console.log(`Export rules release check for ${MAJOR}, against ${BRANCH_REFS.other}`)
  console.log('\nRules that compare the two majors (they block a release):')
  for (const rule of CROSS_BRANCH_RULES[MAJOR]) {
    const found = crossBranch.findings.filter((finding) => finding.rule === rule).length
    console.log(`  ${rule}: ${found}`)
  }
  const contract = contractStatus()
  const contractMismatch = contractProblem(contract, BRANCH_REFS.other)
  console.log(`\nInternals contract: ${contract}`)
  console.log('\nKnown violations in baseline.json (they do not block):')
  for (const rule of baselineRules(MAJOR)) console.log(`  ${rule}: ${count(baseline, rule)}`)

  return [
    ...unknownBaselineRules(baseline, baselineRules(MAJOR)),
    ...compareWithBaseline([...shared.findings, ...major.findings], baseline, {
      rules: baselineRules(MAJOR),
    }),
    ...major.findings
      .filter(({rule}) => (UNEXEMPTED_RULES[MAJOR] as readonly string[]).includes(rule))
      .map(({message}) => message),
    ...shared.staleAllowListNames,
    ...major.staleAllowListNames,
    ...crossBranch.staleAllowListNames,
    ...crossBranch.findings.map(({message}) => message),
    ...(contractMismatch ? [contractMismatch] : []),
  ]
}

let blocking: string[]
try {
  blocking = check()
} catch (error) {
  blocking = [error instanceof Error ? error.message : String(error)]
}
if (blocking.length > 0) {
  console.log(`\nNO-GO: ${blocking.length} problems\n${blocking.map((p) => `- ${p}`).join('\n')}`)
  process.exitCode = 1
} else {
  console.log('\nGO')
}
