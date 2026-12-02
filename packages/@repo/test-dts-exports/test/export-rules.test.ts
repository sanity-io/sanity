/**
 * Applies the shared export rules in `export-rules/engine.ts` to the built `.d.ts` file of every
 * entry in `packages/sanity/package.json#exports`, so build `sanity` first. A violation passes
 * only while `export-rules/baseline.json` lists it, and a listed one that is fixed fails until the
 * baseline is regenerated.
 */
import fs from 'node:fs'
import path from 'node:path'

import {beforeAll, describe, expect, test} from 'vitest'

import {EXPORT_RULES_ALLOW_LIST} from '../export-rules/allowList'
import {compareWithBaseline, unknownBaselineRules} from '../export-rules/baseline'
import {
  baselineRules,
  CROSS_BRANCH_RULES,
  readBaseline,
  readBuiltPackage,
  readContract,
  REPO_ROOT,
  type RuleSetResult,
  SHARED_RULES,
  sharedFindings,
} from '../export-rules/check'
import {checkContractFrozen} from '../export-rules/contract'
import {
  checkAllowList,
  checkEntryDeclarations,
  classOf,
  folderOf,
  isInternalsEntry,
  readPackageEntries,
} from '../export-rules/engine'
import {CONTRACT_FROZEN, ENTRY_DECLARATIONS, MAJOR} from '../export-rules/entries'

const packageEntries = readPackageEntries(
  JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'packages/sanity/package.json'), 'utf8')),
)
const baseline = readBaseline()

/** Binding the built `.d.ts` files and the chunks they import takes seconds on a CI runner. */
const DTS_PARSE_TIMEOUT = 60_000

test('every packages/sanity/package.json#exports entry is declared public or internal', () => {
  expect(
    checkEntryDeclarations(
      packageEntries.map(({entry}) => entry),
      ENTRY_DECLARATIONS,
    ),
  ).toEqual([])
})

test('the allow list only lists entries of the right class, with reasons and tickets', () => {
  expect(checkAllowList(EXPORT_RULES_ALLOW_LIST, ENTRY_DECLARATIONS)).toEqual([])
})

test('CONTRACT_FROZEN says whether this branch has the internals contract', () => {
  expect(checkContractFrozen(CONTRACT_FROZEN, readContract())).toEqual([])
})

test('the baseline only lists rules this branch applies', () => {
  // A rule that compares the two majors may be baselined for a release; the release check holds it
  expect(
    unknownBaselineRules(baseline, [...baselineRules(MAJOR), ...CROSS_BRANCH_RULES[MAJOR]]),
  ).toEqual([])
})

test('the baseline lists the shared rules only for entries this branch builds', () => {
  const built = new Set(packageEntries.filter(({dts}) => dts).map(({entry}) => entry))
  expect(
    SHARED_RULES.flatMap((rule) =>
      Object.keys(baseline[rule] ?? {})
        .filter((entry) => !built.has(entry))
        .map((entry) => `${rule}: ${entry}`),
    ),
  ).toEqual([])
})

describe('every entry follows the export rules', () => {
  let result: RuleSetResult

  beforeAll(() => {
    result = sharedFindings(readBuiltPackage())
  }, DTS_PARSE_TIMEOUT)

  const failures = (entry: string, rule: (typeof SHARED_RULES)[number]) =>
    compareWithBaseline(result.findings, baseline, {rules: [rule], entry})

  for (const {entry, dts} of packageEntries) {
    if (!dts) continue
    const internal = classOf(entry) === 'internal'
    describe(entry, () => {
      test('every export has a TSDoc tag', () => {
        expect(failures(entry, 'untagged')).toEqual([])
      })

      if (internal) {
        test(
          isInternalsEntry(entry)
            ? 'exports nothing tagged @public, @beta or @alpha'
            : 'exports nothing tagged @public, @beta or @alpha that is not allow-listed',
          () => {
            expect(failures(entry, 'public-on-internal')).toEqual([])
          },
        )
        if (isInternalsEntry(entry)) {
          test('exports only names tagged @internal', () => {
            expect(failures(entry, 'not-internal-on-internals')).toEqual([])
          })
          if (folderOf(entry)) {
            test(`exports only names declared under ${folderOf(entry)}`, () => {
              expect(failures(entry, 'outside-folder')).toEqual([])
            })
          }
          test('exports no tombstones', () => {
            expect(failures(entry, 'tombstone-on-internals')).toEqual([])
          })
        }
      } else {
        test('exports nothing tagged @internal that is neither @deprecated nor allow-listed', () => {
          expect(failures(entry, 'internal-on-public')).toEqual([])
        })
      }
    })
  }

  test('the allow list has no stale names', () => {
    expect(result.staleAllowListNames).toEqual([])
  })
})
