/**
 * Writes `baseline.json` from this branch's build: every violation the branch still has, by rule
 * and entry. Run it after fixing violations, so the baseline shrinks with them, and never to make
 * a new violation pass. Build `sanity` first.
 *
 * The rules that compare the two majors stay out, except the ones the baseline already lists and
 * the ones `--cross-branch <rule>` names: their findings against `BRANCH_REFS.other` are written
 * too (fetch it first), so a branch can release with them baselined and burn them down.
 */
import fs from 'node:fs'
import path from 'node:path'
import {parseArgs} from 'node:util'

import {BASELINE_PATH, baselinedCrossBranchRules, toBaseline} from './baseline'
import {
  branchFindings,
  CROSS_BRANCH_RULES,
  crossBranchFindings,
  readBaseline,
  readBuiltPackage,
  REPO_ROOT,
} from './check'
import {BRANCH_REFS, MAJOR} from './entries'

const {values} = parseArgs({options: {'cross-branch': {type: 'string', multiple: true}}})
const requested: string[] = values['cross-branch'] ?? []
const unknown = requested.filter(
  (rule) => !(CROSS_BRANCH_RULES[MAJOR] as readonly string[]).includes(rule),
)
if (unknown.length > 0) {
  throw new Error(
    `--cross-branch takes a rule that compares the two majors on ${MAJOR} (${CROSS_BRANCH_RULES[MAJOR].join(', ')}), not ${unknown.join(', ')}`,
  )
}
const crossBranchRules = [
  ...new Set([
    ...baselinedCrossBranchRules(readBaseline(), CROSS_BRANCH_RULES[MAJOR]),
    ...requested,
  ]),
]

const built = readBuiltPackage()
const {shared, major} = branchFindings(built, MAJOR, BRANCH_REFS.own)
const crossBranch =
  crossBranchRules.length > 0
    ? crossBranchFindings(built, MAJOR, BRANCH_REFS.other).findings.filter(({rule}) =>
        crossBranchRules.includes(rule),
      )
    : []
const findings = [...shared.findings, ...major.findings, ...crossBranch]
fs.writeFileSync(
  path.join(REPO_ROOT, BASELINE_PATH),
  `${JSON.stringify(toBaseline(findings), null, 2)}\n`,
)
console.log(`Wrote ${findings.length} violations to ${BASELINE_PATH}`)
