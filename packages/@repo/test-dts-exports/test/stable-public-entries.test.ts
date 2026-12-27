/**
 * `sanity/dashboard` and `sanity/media-library` are public entries that v7 does not break: every
 * export v6 has stays on the same entry, as a runtime export or a type-only one as on v6, with a
 * release tag at least as wide, and without a tombstone. v6 is read from the facts the v6 to v7
 * export changes report was built from (`export-changes/v6-surface.json`), so pull requests do not
 * read the v6 branch.
 */
import {describe, expect, test} from 'vitest'

import {
  readV6Surface,
  readV7Facts,
  type V6Facts,
  type V7Facts,
  workingTreeReader,
} from '../export-changes/report'
import {type ReleaseTag} from '../export-rules/engine'
import {withoutTombstoneBlocks} from '../export-rules/v6'

const STABLE_ENTRIES = ['sanity/dashboard', 'sanity/media-library']

const RELEASE_ORDER: readonly ReleaseTag[] = ['internal', 'alpha', 'beta', 'public']

/** What v7 breaks of `entry`'s v6 exports, one line per name. */
function breakingChanges(entry: string, v6: V6Facts, v7: V7Facts): string[] {
  const problems: string[] = []
  for (const [name, facts] of v6.get(entry) ?? []) {
    if (v7.messages.get(entry)?.has(name)) {
      problems.push(`${name}: v7 tombstones it`)
      continue
    }
    const kind = v7.kinds.get(entry)?.get(name)
    if (!kind) {
      problems.push(`${name}: v7 does not export it`)
      continue
    }
    if (facts.kind !== 'unknown' && kind !== 'unknown' && kind !== facts.kind) {
      problems.push(`${name}: v6 exports it as a ${facts.kind}, v7 as a ${kind}`)
    }
    const tag = v7.tags.get(entry)?.get(name)
    if (facts.tag && tag && RELEASE_ORDER.indexOf(tag) < RELEASE_ORDER.indexOf(facts.tag)) {
      problems.push(`${name}: @${facts.tag} on v6, @${tag} on v7`)
    }
  }
  return problems
}

describe('the public entries v7 does not break', {timeout: 120_000}, () => {
  const v6 = readV6Surface()
  const v7 = readV7Facts(withoutTombstoneBlocks(workingTreeReader()))

  test.each(STABLE_ENTRIES)('%s keeps every export v6 has', (entry) => {
    expect(v6.get(entry)?.size, `v6-surface.json has no exports of ${entry}`).toBeGreaterThan(0)
    expect(
      breakingChanges(entry, v6, v7),
      `${entry} must export everything v6 does, as the same kind and with at least the same release tag.`,
    ).toEqual([])
  })

  test('reports an export v7 drops from one of them', () => {
    const [entry] = STABLE_ENTRIES
    const [name] = [...v6.get(entry!)!.keys()]
    const kinds = new Map(v7.kinds).set(
      entry!,
      new Map([...v7.kinds.get(entry!)!].filter(([other]) => other !== name)),
    )
    expect(breakingChanges(entry!, v6, {...v7, kinds})).toEqual([`${name}: v7 does not export it`])
  })
})
