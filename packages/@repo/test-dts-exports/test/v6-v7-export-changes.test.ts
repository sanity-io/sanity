/**
 * `export-changes/v6-v7-export-changes.json` and `.md` are generated (`export-changes/report.ts`).
 * The whole report is rebuilt from the v6 facts committed beside it (`v6-surface.json`) and this
 * branch, so changing a tombstone, an export or a tag without regenerating it fails here. Whether
 * those v6 facts still match the v6 branch is only logged, like the other rules that compare the
 * two branches: pull requests never fail on what the other branch did.
 */
import fs from 'node:fs'

import semver from 'semver'
import {describe, expect, test} from 'vitest'

import {indexAvailability, readAvailability} from '../export-changes/availability'
import {
  buildReport,
  type ExportChange,
  type ExportChangesReport,
  findUnexplainedRemovals,
  GENERATE_COMMAND,
  JSON_PATH,
  MARKDOWN_PATH,
  NOTE_KEYS,
  PUBLISHED_EXPORT_CHANGES_PATH,
  publishedExportChanges,
  readNotes,
  readV6Facts,
  readV6Surface,
  readV7Facts,
  REFRESH_V6_COMMAND,
  renderMarkdown,
  serializeV6Facts,
  type V7Facts,
  V6_SURFACE_PATH,
  workingTreeReader,
} from '../export-changes/report'
import {REPO_ROOT} from '../export-rules/check'
import {gitReader} from '../export-rules/engine'
import {BRANCH_REFS} from '../export-rules/entries'
import {withoutTombstoneBlocks} from '../export-rules/v6'

const committed = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8')) as ExportChangesReport
const availability = readAvailability()
const notes = readNotes()
const refs = {v6: BRANCH_REFS.other, v7: BRANCH_REFS.own}
const stale = `The v6 to v7 export changes report is stale. Run \`${GENERATE_COMMAND}\`.`

describe('the v6 to v7 export changes report', {timeout: 120_000}, () => {
  const v6 = readV6Surface()
  const v7 = readV7Facts(withoutTombstoneBlocks(workingTreeReader()))

  test('the Markdown is rendered from the JSON', () => {
    expect(fs.readFileSync(MARKDOWN_PATH, 'utf8'), stale).toBe(renderMarkdown(committed))
  })

  test('what v7 does with each export matches this branch', () => {
    expect(buildReport(v6, v7, refs, availability, notes), stale).toEqual(committed)
  })

  test('notes use keys the docs site accepts and say something', () => {
    const entries = Object.entries(committed.notes ?? {})
    expect(entries.length).toBeGreaterThan(0)
    for (const [key, text] of entries) {
      expect(NOTE_KEYS, key).toContain(key)
      expect(text.trim().length, key).toBeGreaterThan(0)
    }
  })

  test('the copy `sanity` publishes matches the report and the v6 releases it was built from', () => {
    expect(JSON.parse(fs.readFileSync(PUBLISHED_EXPORT_CHANGES_PATH, 'utf8')), stale).toEqual(
      publishedExportChanges(committed, availability),
    )
  })

  test('every removal says why the export went, and the manifest agrees with itself', () => {
    expect(
      findUnexplainedRemovals(buildReport(v6, v7, refs, availability), v7),
      'Set `reason` and `pr` on the tombstone in packages/sanity/src/_exports/tombstones/manifest.json ' +
        '(under `removals` for an entry that never gets tombstones), and say in its message why it ' +
        'went and what replaces it.',
    ).toEqual([])
  })

  test('rejects a bare removal notice and a missing reason', () => {
    const [entry, name] = [...v7.removals]
      .flatMap(([e, records]) => [...records.keys()].map((n) => [e, n] as const))
      .find(([e, n]) => v7.messages.get(e)?.has(n))!
    const messages = new Map(v7.messages).set(
      entry,
      new Map(v7.messages.get(entry)).set(name, 'Removed in v7.'),
    )
    const removals = new Map(v7.removals).set(entry, new Map(v7.removals.get(entry)).set(name, {}))
    const bare = {...v7, messages, removals}
    expect(findUnexplainedRemovals(buildReport(v6, bare, refs), bare)).toEqual(
      expect.arrayContaining([
        expect.stringMatching(new RegExp(`^${name} in ${entry}: its reason is undefined`)),
        `${name} in ${entry}: its notice "Removed in v7." does not say why it went`,
      ]),
    )
  })

  test('lists a name it did not list once v7 changes that name', () => {
    const listed = new Set(committed.changes.map(({from, name}) => `${from} ${name}`))
    const [entry, name, tag] = [...v6]
      .flatMap(([from, names]) => [...names].map(([n, {tag: t}]) => [from, n, t] as const))
      .find(
        ([from, n, t]) =>
          t === 'beta' && !listed.has(`${from} ${n}`) && v7.tags.get(from)?.get(n) === t,
      )!
    const tags = new Map(v7.tags).set(entry, new Map(v7.tags.get(entry)).set(name, 'public'))
    const rebuilt = buildReport(v6, {...v7, tags}, refs)
    expect(rebuilt.changes).toContainEqual(
      expect.objectContaining({from: entry, name, fate: 'kept', tags: {v6: tag, v7: 'public'}}),
    )
    expect(rebuilt).not.toEqual(committed)
  })

  test('the v6 facts it was built from match the v6 branch, reported only', () => {
    let fresh: string
    try {
      fresh = serializeV6Facts(readV6Facts(gitReader(REPO_ROOT, BRANCH_REFS.other)))
    } catch (error) {
      console.warn(
        `Cannot compare with ${BRANCH_REFS.other}: ${error instanceof Error ? error.message : error}`,
      )
      return
    }
    if (fresh !== fs.readFileSync(V6_SURFACE_PATH, 'utf8')) {
      console.warn(
        `${BRANCH_REFS.other} changed what v6 exports since v6-surface.json was refreshed. ` +
          `Refresh it in the next sync of ${BRANCH_REFS.other} into this branch: \`${REFRESH_V6_COMMAND}\`.`,
      )
    }
  })
})

describe('the copy `sanity` publishes', () => {
  const INTERNALS = 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver'
  const published = JSON.parse(fs.readFileSync(PUBLISHED_EXPORT_CHANGES_PATH, 'utf8')) as Record<
    string,
    Record<string, Record<string, unknown>>
  >
  const change = (
    fields: Partial<ExportChange> & Pick<ExportChange, 'name' | 'from' | 'fate'>,
  ): ExportChange => ({kind: 'runtime', declaredIn: null, ...fields})
  const publish = (changes: ExportChange[]) =>
    publishedExportChanges({...committed, changes}, availability)

  test('lists no export of an internals entry under `$internal`', () => {
    expect(
      Object.keys(published.$internal!).filter((entry) => entry.startsWith(INTERNALS)),
    ).toEqual([])
    const tags = {v6: 'beta', v7: 'internal'} as const
    expect(
      publish([
        change({name: 'Kept', from: 'sanity/_unstable-embedded', fate: 'kept', tags}),
        change({name: 'OnInternals', from: `${INTERNALS}/lazy`, fate: 'kept', tags}),
      ]).$internal,
    ).toEqual({'sanity/_unstable-embedded': {Kept: {kind: 'runtime', v6Tag: 'beta'}}})
  })

  test('gives every move to a `sanity` entry a `v6Since`, `null` when no v6 release exports it there', () => {
    const moves = Object.entries(published)
      .filter(([key]) => !key.startsWith('$'))
      .flatMap(([from, names]) => Object.entries(names).map(([name, c]) => ({from, name, c})))
      .filter(({c}) => typeof c.movedTo === 'string' && /^sanity(\/|$)/.test(c.movedTo))
    expect(
      moves
        .filter(
          ({c}) => !('v6Since' in c) || !(c.v6Since === null || semver.valid(String(c.v6Since))),
        )
        .map(({from, name}) => `${from} ${name}`),
    ).toEqual([])
    expect(
      publish([
        change({name: 'NotOnV6', from: 'sanity', fate: 'moved', to: 'sanity/structure'}),
        change({
          name: 'OnV6',
          from: 'sanity',
          fate: 'moved',
          to: 'sanity/structure',
          v6Since: '6.20.0',
        }),
        change({name: 'ElsewhereNow', from: 'sanity', fate: 'moved', to: '@sanity/types'}),
      ]).sanity,
    ).toEqual({
      NotOnV6: {movedTo: 'sanity/structure', kind: 'runtime', v6Since: null},
      OnV6: {movedTo: 'sanity/structure', kind: 'runtime', v6Since: '6.20.0'},
      ElsewhereNow: {movedTo: '@sanity/types', kind: 'runtime'},
    })
  })
})

describe('a name another v7 entry also exports', () => {
  const DESK = 'packages/sanity/src/desk/index.ts'
  const STRUCTURE_DOCUMENT = 'packages/sanity/src/structure/structureBuilder/Document.ts'
  const STRUCTURE_NODES = 'packages/sanity/src/structure/structureBuilder/StructureNodes.ts'
  const deskAlias = (module: string, name: string, deprecation: string) => ({
    kind: 'type' as const,
    declaredIn: DESK,
    aliasOf: {module, name},
    tag: 'beta' as const,
    deprecation,
  })
  const v6 = new Map([
    [
      'sanity/desk',
      new Map([
        [
          'DocumentOptions',
          deskAlias(
            STRUCTURE_DOCUMENT,
            'DocumentOptions',
            'Studio v7 removes `sanity/desk` and this type. `sanity` exports an unrelated `DocumentOptions` for the options of document schema types.',
          ),
        ],
        [
          'Builder',
          deskAlias(STRUCTURE_NODES, 'Builder', 'Import from `sanity/structure` instead'),
        ],
      ]),
    ],
  ])
  const v7 = {
    kinds: new Map([
      ['sanity', new Map([['DocumentOptions', 'type' as const]])],
      ['sanity/structure', new Map([['Builder', 'type' as const]])],
    ]),
    origins: new Map([
      [
        'sanity',
        new Map([
          ['DocumentOptions', 'packages/@sanity/types/src/schema/definition/type/document.ts'],
        ]),
      ],
      ['sanity/structure', new Map([['Builder', STRUCTURE_NODES]])],
    ]),
    tags: new Map(),
    messages: new Map([['sanity/structure', new Map([['DocumentOptions', 'Removed in v7.']])]]),
    tombstoneKinds: new Map(),
    removals: new Map(),
  }
  const changes = buildReport(v6, v7, refs, availability).changes

  test('is a homonym, and the name is removed, when nothing backs a move there', () => {
    expect(changes.find(({name}) => name === 'DocumentOptions')).toMatchObject({
      from: 'sanity/desk',
      fate: 'removed',
    })
  })

  test('is where the name moved when v7 exports the same declaration there', () => {
    expect(changes.find(({name}) => name === 'Builder')).toMatchObject({
      from: 'sanity/desk',
      fate: 'moved',
      to: 'sanity/structure',
    })
    expect(committed.changes).toContainEqual(
      expect.objectContaining({
        from: 'sanity/desk',
        name: 'DocumentOptions',
        fate: 'moved',
        to: 'sanity/structure',
      }),
    )
  })
})

describe('a removals record for a name v7 still exports from another entry', () => {
  const DECLARED_IN = 'packages/sanity/src/core/config/types.ts'
  const v6 = new Map([
    [
      'sanity/_unstable-embedded',
      new Map([
        [
          'Moved',
          {
            kind: 'type' as const,
            declaredIn: DECLARED_IN,
            aliasOf: null,
            tag: null,
            deprecation: null,
          },
        ],
      ]),
    ],
  ])
  const v7 = {
    kinds: new Map([['sanity', new Map([['Moved', 'type' as const]])]]),
    origins: new Map([['sanity', new Map([['Moved', DECLARED_IN]])]]),
    tags: new Map(),
    messages: new Map(),
    tombstoneKinds: new Map(),
    removals: new Map([
      [
        'sanity/_unstable-embedded',
        new Map([
          [
            'Moved',
            {
              reason: 'code-deleted',
              pr: 1,
              note: 'Removed in v7. Studio no longer uses it internally, so its code was deleted.',
            },
          ],
        ]),
      ],
    ]),
  }
  const report = buildReport(v6, v7, refs)

  test('reports the move, not the removal', () => {
    expect(report.changes).toEqual([
      expect.objectContaining({name: 'Moved', fate: 'moved', to: 'sanity'}),
    ])
  })

  test('fails on the record', () => {
    expect(findUnexplainedRemovals(report, v7)).toEqual([
      'Moved in sanity/_unstable-embedded: listed under `removals`, but v6 does not export it there or v7 still does',
    ])
  })
})

describe('a removal notice', () => {
  const v6 = new Map([
    [
      'sanity',
      new Map([
        [
          'Gone',
          {kind: 'value' as const, declaredIn: null, aliasOf: null, tag: null, deprecation: null},
        ],
      ]),
    ],
  ])
  const facts = (message: string) => ({
    kinds: new Map(),
    origins: new Map(),
    tags: new Map(),
    messages: new Map([['sanity', new Map([['Gone', message]])]]),
    tombstoneKinds: new Map(),
    removals: new Map([['sanity', new Map([['Gone', {reason: 'code-deleted', pr: 1}]])]]),
  })
  const problems = (message: string) =>
    findUnexplainedRemovals(buildReport(v6, facts(message), refs), facts(message))

  test.each([
    'Removed in v7. Delete the usage: nothing outside Studio used it.',
    'Removed in v7. Delete the usage: it had no public use.',
    'Removed in v7. Delete the usage: it was only used inside the package.',
    'Removed in v7. Delete the usage: it was unused.',
  ])('rejects the claim that nobody outside Studio used it: %s', (message) => {
    expect(problems(message)).toEqual([
      'Gone in sanity: its notice claims nobody outside Studio used it; say what Studio does instead',
    ])
  })

  test('accepts a notice that says what Studio does', () => {
    expect(
      problems(
        'Removed in v7. Delete the usage: Studio no longer uses it internally, so its code was deleted.',
      ),
    ).toEqual([])
  })

  test.each([
    'Removed in v7. Delete the usage: it only provided the defaults `ZIndexContext` already has.',
    'Removed in v7. Use `defineConfig` from `sanity` instead.',
    'Removed in v7. Use `useColorSchemeValue` from `sanity`, which works differently: it returns the scheme itself.',
    'Removed in v7. There is no replacement: the legacy key-value store is gone.',
  ])('accepts a notice that opens with the kind of migration: %s', (message) => {
    expect(problems(message)).toEqual([])
  })

  test.each([
    'Removed in v7. Studio no longer uses it internally, so its code was deleted.',
    'Removed in v7. Use `useColorSchemeValue` from `sanity`.',
    'Removed in v7: legacy scheduled publishing is no longer part of Studio.',
  ])('rejects a notice that does not say what to do: %s', (message) => {
    expect(problems(message)).toEqual([
      expect.stringMatching(/^Gone in sanity: its notice does not say what to do after/),
    ])
  })
})

describe('a move to an entry v6 also exports the name from', () => {
  test('says v6 has it on both entries', () => {
    expect(committed.changes).toContainEqual(
      expect.objectContaining({
        from: 'sanity',
        name: 'Locale',
        fate: 'moved',
        to: 'sanity/i18n',
        alsoOnV6: true,
      }),
    )
    expect(
      committed.changes.find(({from, name}) => from === 'sanity' && name === 'DRAFTS_FOLDER'),
    ).not.toHaveProperty('alsoOnV6')
  })
})

describe('the first v6 release a moved export is available from', () => {
  const moved = committed.changes.filter(({fate}) => fate === 'moved')
  const {publishedThrough, planned} = availability

  test('is on every move to a `sanity` entry, and on no move to another package', () => {
    for (const change of moved) {
      const own = change.to?.startsWith('sanity') === true
      expect(change.v6Since !== undefined, `${change.from}: ${change.name} to ${change.to}`).toBe(
        own,
      )
    }
  })

  test('is a stable release up to the planned one, and says which are not published yet', () => {
    expect(committed.v6Releases).toEqual({publishedThrough, planned})
    expect(semver.gt(planned, publishedThrough)).toBe(true)
    for (const change of moved) {
      if (change.v6Since) expect(semver.valid(change.v6Since)).toBe(change.v6Since)
      if (change.v6Since) expect(semver.lte(change.v6Since, planned)).toBe(true)
    }
  })

  test('is the release of the name the move ends at, which a rename changes', () => {
    const index = indexAvailability(availability)
    for (const change of moved.filter(({v6Since}) => v6Since)) {
      expect(index.get(change.to!)?.get(change.toName ?? change.name)).toBe(change.v6Since)
    }
  })

  test('is the first release, even when v6 had the name at that entry long before', () => {
    const v7: V7Facts = {
      kinds: new Map(),
      origins: new Map(),
      tags: new Map(),
      messages: new Map([['sanity', new Map([['Locale', 'Moved to `sanity/i18n`.']])]]),
      tombstoneKinds: new Map(),
      removals: new Map(),
    }
    const v6Names = new Map([
      [
        'sanity',
        new Map([
          [
            'Locale',
            {kind: 'type' as const, declaredIn: null, aliasOf: null, tag: null, deprecation: null},
          ],
        ]),
      ],
    ])
    const snapshot = {
      ...availability,
      firstAvailable: {'sanity/i18n': {'6.0.0': ['Locale']}},
    }
    expect(buildReport(v6Names, v7, refs, snapshot).changes).toContainEqual(
      expect.objectContaining({name: 'Locale', to: 'sanity/i18n', v6Since: '6.0.0'}),
    )
    expect(buildReport(v6Names, v7, refs).changes[0]).not.toHaveProperty('v6Since')
  })

  test('has each name once per entry in the snapshot, under a release no newer than the planned one', () => {
    for (const [entry, byRelease] of Object.entries(availability.firstAvailable)) {
      const names = Object.values(byRelease).flat()
      expect(new Set(names).size, entry).toBe(names.length)
      for (const release of Object.keys(byRelease)) {
        expect(semver.lte(release, planned), `${entry} ${release}`).toBe(true)
      }
    }
  })
})
