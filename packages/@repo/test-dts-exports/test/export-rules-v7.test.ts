/**
 * The export rules only v7 applies, and a report of the ones that compare it with the v6 branch.
 * v6 is read through git (`BRANCH_REFS.other`, which the Test exports workflow fetches), never
 * from npm. The comparison depends on both branches, so it only reports here, and the release
 * check (`pnpm --filter @repo/test-dts-exports check:export-rules-release`) enforces it. Reads the
 * built `.d.ts` and `.js` files, so build `sanity` first.
 */
import {beforeAll, describe, expect, test} from 'vitest'

import {compareWithBaseline} from '../export-rules/baseline'
import {
  internalsSurface,
  readBaseline,
  readBuiltPackage,
  readContract,
  REPO_ROOT,
  type RuleSetResult,
  v7Findings,
} from '../export-rules/check'
import {MAJOR} from '../export-rules/entries'
import {
  findDroppedInternals,
  findUnrecordedInternals,
  readFloor,
} from '../export-rules/internalsFloor'
import {reportCrossBranchFindings} from './reportCrossBranchFindings'

/** Binding the built `.d.ts` files and the chunks they import takes seconds on a CI runner. */
const DTS_PARSE_TIMEOUT = 60_000

describe.runIf(MAJOR === 'v7')('v7 follows its own export rules', () => {
  const baseline = readBaseline()
  let local: RuleSetResult
  let internals: ReturnType<typeof internalsSurface>

  beforeAll(() => {
    const built = readBuiltPackage()
    local = v7Findings(built)
    internals = internalsSurface(built)
  }, DTS_PARSE_TIMEOUT)

  test('the internals entry exports no type-only export that a public entry has a tombstone for', () => {
    expect(
      local.findings
        .filter(({rule}) => rule === 'type-moved-to-internals')
        .map(({message}) => message),
    ).toEqual([])
  })

  // The contract is frozen at the v6 release; until then there is nothing to check against.
  test.skipIf(readContract() === null)(
    'the internals entry and its subpaths export at least the internals contract, at the same path and with the same kind',
    () => {
      expect(
        compareWithBaseline(local.findings, baseline, {
          rules: ['contract-missing', 'contract-kind'],
        }),
      ).toEqual([])
    },
  )

  test('the internals entries keep every name in internals-floor.json, at the same path and kind', () => {
    expect(
      findDroppedInternals(readFloor(REPO_ROOT), internals),
      'Plugins import these from the internals path: export them there again, even when a public ' +
        'entry exports them too. Take a name out of internals-floor.json only when its code is deleted.',
    ).toEqual([])
  })

  test('internals-floor.json has every name the internals entries export', () => {
    expect(
      findUnrecordedInternals(readFloor(REPO_ROOT), internals),
      'Run `pnpm --filter @repo/test-dts-exports generate:internals-floor` after a build.',
    ).toEqual([])
  })

  test(
    'reports what the release check would find against the v6 branch',
    {timeout: DTS_PARSE_TIMEOUT},
    () => {
      reportCrossBranchFindings('v7')
    },
  )
})
