import {crossBranchFindings, CROSS_BRANCH_RULES, readBuiltPackage} from '../export-rules/check'
import {type Major} from '../export-rules/engine'
import {BRANCH_REFS} from '../export-rules/entries'

const RELEASE_CHECK = 'pnpm --filter @repo/test-dts-exports check:export-rules-release'

/**
 * Logs how many names break each rule that compares this major with the other major's branch.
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
  if (findings.length === 0) return
  const counts = CROSS_BRANCH_RULES[major]
    .map((rule) => `${rule}: ${findings.filter((finding) => finding.rule === rule).length}`)
    .join(', ')
  console.warn(
    `Compared with ${BRANCH_REFS.other}, a release of ${major} would fail on ${findings.length} names (${counts}). ` +
      `\`${RELEASE_CHECK}\` lists them.`,
  )
}
