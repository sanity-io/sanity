/**
 * v7 keeps every type-only export a public entry has on v6, at that entry, unless
 * `export-rules/typeOnly.ts` lets it go (2 Dec ruling). v6 comes from
 * `export-changes/v6-surface.json`, which records the module that declares each export but not the
 * name or the text it is declared with, so here a declaration is gone when that module neither
 * declares nor exports the name any more.
 */
import {describe, expect, test} from 'vitest'

import {readV6Surface, workingTreeReader} from '../export-changes/report'
import {readSourceKinds} from '../export-rules/engine'
import {
  isPublicEntry,
  readPublishedDeprecations,
  typeOnlyRemovalReason,
} from '../export-rules/typeOnly'
import {TYPE_ONLY_REMOVALS} from '../export-rules/typeOnlyRemovalAllowList'
import {withoutTombstoneBlocks} from '../export-rules/v6'

describe('type-only exports of the public entries', {timeout: 120_000}, () => {
  const v6 = readV6Surface()
  const read = withoutTombstoneBlocks(workingTreeReader())
  const v7 = readSourceKinds(read, () => true)
  const reasons = new Map<string, string>()
  const removed: string[] = []

  test('stay on their v6 entry on v7', () => {
    const deprecations = readPublishedDeprecations()
    for (const [entry, names] of v6) {
      if (!isPublicEntry(entry)) continue
      for (const [name, facts] of names) {
        if (facts.kind !== 'type' || v7.get(entry)?.has(name)) continue
        const declaration = facts.declaredIn ? {file: facts.declaredIn, name, texts: []} : null
        const reason = typeOnlyRemovalReason(entry, name, declaration, {
          read,
          files: [],
          deprecations,
        })
        if (reason) reasons.set(`${entry} ${name}`, reason)
        else removed.push(`${entry} ${name}`)
      }
    }
    expect(
      removed.toSorted(),
      'Export these types from their v6 entry again, with the release tag they have on v6, or ' +
        'record the decision to remove them in `export-rules/typeOnlyRemovalAllowList.ts`.',
    ).toEqual([])
  })

  test('the allow list names only types v7 removes from their v6 entry', () => {
    const stale = TYPE_ONLY_REMOVALS.flatMap(({entries}) =>
      Object.entries(entries).flatMap(([entry, names]) => names.map((name) => `${entry} ${name}`)),
    ).filter((key) => reasons.get(key) !== 'allow-list')
    expect(stale, 'Take these off `export-rules/typeOnlyRemovalAllowList.ts`.').toEqual([])
  })
})
