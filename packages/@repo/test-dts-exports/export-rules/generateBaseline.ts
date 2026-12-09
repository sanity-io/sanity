/**
 * Writes `baseline.json` from this branch's build: every violation the branch still has, by rule
 * and entry. Run it after fixing violations, so the baseline shrinks with them, and never to make
 * a new violation pass. Build `sanity` first.
 */
import fs from 'node:fs'
import path from 'node:path'

import {BASELINE_PATH, toBaseline} from './baseline'
import {baselineRules, branchFindings, readBuiltPackage, REPO_ROOT} from './check'
import {BRANCH_REFS, MAJOR} from './entries'

const {shared, major} = branchFindings(readBuiltPackage(), MAJOR, BRANCH_REFS.own)
const findings = [...shared.findings, ...major.findings].filter(({rule}) =>
  baselineRules(MAJOR).includes(rule),
)
fs.writeFileSync(
  path.join(REPO_ROOT, BASELINE_PATH),
  `${JSON.stringify(toBaseline(findings), null, 2)}\n`,
)
console.log(`Wrote ${findings.length} violations to ${BASELINE_PATH}`)
