/**
 * The export rules only v6 applies, from `export-rules/engine.ts` and the v6-only
 * `export-rules/v6.ts`, and a report of the ones that compare it with the v7 branch. The other
 * refs are read through git, never from npm: `BRANCH_REFS.own` as the base a public export may not
 * be removed from, and `BRANCH_REFS.other` for what v7 exports. The Test exports workflow fetches
 * both. The comparison with v7 depends on both branches, so it only reports here, and the release
 * check (`pnpm --filter @repo/test-dts-exports check:export-rules-release`) enforces it. Reads the
 * built `.d.ts` and `.js` files, so build `sanity` first.
 */
import {beforeAll, describe, expect, test} from 'vitest'

import {compareWithBaseline} from '../export-rules/baseline'
import {
  readBaseline,
  readBuiltPackage,
  readContract,
  type RuleSetResult,
  v6Findings,
} from '../export-rules/check'
import {BRANCH_REFS, MAJOR} from '../export-rules/entries'
import {reportCrossBranchFindings} from './reportCrossBranchFindings'

/** Binding the built `.d.ts` files and the chunks they import takes seconds on a CI runner. */
const DTS_PARSE_TIMEOUT = 60_000

describe.runIf(MAJOR === 'v6')('v6 follows its own export rules', () => {
  const baseline = readBaseline()
  let local: RuleSetResult

  beforeAll(() => {
    local = v6Findings(readBuiltPackage(), BRANCH_REFS.own)
  }, DTS_PARSE_TIMEOUT)

  const failures = (rule: string) => compareWithBaseline(local.findings, baseline, {rules: [rule]})

  test(`no public entry stops exporting anything ${BRANCH_REFS.own} exports`, () => {
    expect(failures('removed-from-public-entry')).toEqual([])
  })

  test('a name exported from two or more entries has at most one copy that is neither @deprecated nor allow-listed', () => {
    expect(failures('duplicate')).toEqual([])
  })

  test('a name on a public entry and an internals path is one implementation', () => {
    expect(failures('different-implementation')).toEqual([])
  })

  // The contract is frozen at the v6 release; until then there is nothing to check against.
  test.skipIf(readContract() === null)(
    'the internals entry and its subpaths export exactly the internals contract',
    () => {
      expect(
        compareWithBaseline(local.findings, baseline, {
          rules: ['contract-missing', 'contract-kind', 'contract-extra'],
        }),
      ).toEqual([])
    },
  )

  test('the duplicates list has no stale names', () => {
    expect(local.staleAllowListNames).toEqual([])
  })

  test(
    'reports what the release check would find against the v7 branch',
    {timeout: DTS_PARSE_TIMEOUT},
    () => {
      reportCrossBranchFindings('v6')
    },
  )
})
