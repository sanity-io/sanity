/**
 * `export-changes/v6-v7-export-changes.json` and `.md` are generated (`export-changes/report.ts`).
 * The whole report is rebuilt from the v6 facts committed beside it (`v6-surface.json`) and this
 * branch, so changing a tombstone, an export or a tag without regenerating it fails here. Whether
 * those v6 facts still match the v6 branch is only logged, like the other rules that compare the
 * two branches: pull requests never fail on what the other branch did.
 */
import fs from 'node:fs'

import {describe, expect, test} from 'vitest'

import {
  buildReport,
  type ExportChangesReport,
  findUnexplainedRemovals,
  GENERATE_COMMAND,
  JSON_PATH,
  MARKDOWN_PATH,
  readV6Facts,
  readV6Surface,
  readV7Facts,
  REFRESH_V6_COMMAND,
  renderMarkdown,
  serializeV6Facts,
  V6_SURFACE_PATH,
  workingTreeReader,
} from '../export-changes/report'
import {REPO_ROOT} from '../export-rules/check'
import {gitReader} from '../export-rules/engine'
import {BRANCH_REFS} from '../export-rules/entries'
import {withoutTombstoneBlocks} from '../export-rules/v6'

const committed = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8')) as ExportChangesReport
const refs = {v6: BRANCH_REFS.other, v7: BRANCH_REFS.own}
const stale = `The v6 to v7 export changes report is stale. Run \`${GENERATE_COMMAND}\`.`

describe('the v6 to v7 export changes report', {timeout: 120_000}, () => {
  const v6 = readV6Surface()
  const v7 = readV7Facts(withoutTombstoneBlocks(workingTreeReader()))

  test('the Markdown is rendered from the JSON', () => {
    expect(fs.readFileSync(MARKDOWN_PATH, 'utf8'), stale).toBe(renderMarkdown(committed))
  })

  test('what v7 does with each export matches this branch', () => {
    expect(buildReport(v6, v7, refs), stale).toEqual(committed)
  })

  test('every removal says why the export went, and the manifest agrees with itself', () => {
    expect(
      findUnexplainedRemovals(buildReport(v6, v7, refs), v7),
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
  const changes = buildReport(v6, v7, refs).changes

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
    'Removed in v7. Nothing outside Studio used it, so its code was deleted.',
    'Removed in v7. It had no public use.',
    'Removed in v7: it was only used inside the package.',
    'Removed in v7. It was unused.',
  ])('rejects the claim that nobody outside Studio used it: %s', (message) => {
    expect(problems(message)).toEqual([
      'Gone in sanity: its notice claims nobody outside Studio used it; say what Studio does instead',
    ])
  })

  test('accepts a notice that says what Studio does', () => {
    expect(
      problems('Removed in v7. Studio no longer uses it internally, so its code was deleted.'),
    ).toEqual([])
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
