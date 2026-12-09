/**
 * Export tombstones: type-only `@deprecated` `Tombstone<…>` declarations for names the published
 * baseline (the newer of `sanity@latest` and `sanity@next`)
 * exports and the workspace removed or moved. See AGENTS.md ("Export tombstones (v7)").
 */
import {readFileSync} from 'node:fs'
import path from 'node:path'

import {describe, expect, it} from 'vitest'

import {
  diffSurfaces,
  entryImportPath,
  fetchPublishedPackage,
  findBrokenReplacementImports,
  findBrokenTypeOnlyExports,
  findMissingMovedToPackageHints,
  formatSurfaceDiff,
  parseReplacementImports,
  isSameType,
  isTombstoneExemptEntry,
  newestTaggedVersion,
  readManifest,
  readMovedToPackageSurfaces,
  readSurface,
  type Surface,
  WORKSPACE_PACKAGE_DIR,
} from '../tombstones/surface.mjs'

const manifest = readManifest()
const workspace = readSurface(WORKSPACE_PACKAGE_DIR)

/** Binding the built `.d.ts` files and the chunks they import takes seconds on a CI runner. */
const DTS_PARSE_TIMEOUT = 60_000

/** TypeScript cuts a type of 320 characters or more out of an error message. */
const MAX_PRINTED_TYPE_LENGTH = 319

/** Typed `never`, because published `@sanity/cli-core` typings read them (see `generate.mjs`). */
const NEVER_TOMBSTONES: Record<string, string[]> = {
  '.': ['createDefaultIcon', 'generateStudioManifest', 'resolveConfig'],
}

/**
 * True when the entry's JS (or a local module it re-exports from) lists `name` as a runtime
 * export. Reads the source text so the studio graph never has to be executed.
 */
function jsExportsName(libDir: string, entryJs: string, name: string): boolean {
  const visited = new Set<string>()
  const queue = [entryJs]
  while (queue.length > 0) {
    const file = queue.pop()!
    if (visited.has(file)) continue
    visited.add(file)
    let source: string
    try {
      source = readFileSync(path.join(libDir, file), 'utf8')
    } catch {
      continue
    }
    for (const block of source.matchAll(/export\s*\{([^}]+)\}/g)) {
      for (const spec of block[1].split(',')) {
        const parts = spec
          .trim()
          .split(/\s+as\s+/)
          .map((part) => part.trim())
        if ((parts[1] ?? parts[0]) === name) return true
      }
    }
    if (new RegExp(`export\\s+(?:async\\s+)?function\\s+${name}\\b`).test(source)) return true
    if (new RegExp(`export\\s+(?:const|let|var|class)\\s+${name}\\b`).test(source)) return true
    for (const match of source.matchAll(
      /export\s*(?:\*|\{[^}]*\})\s*from\s*["']\.\/([^"']+)["']/g,
    )) {
      queue.push(match[1].endsWith('.js') ? match[1] : `${match[1]}.js`)
    }
  }
  return false
}

describe('export tombstones', () => {
  const {exports} = JSON.parse(
    readFileSync(path.join(WORKSPACE_PACKAGE_DIR, 'package.json'), 'utf8'),
  ) as {exports: Record<string, {default: string}>}

  for (const [entry, tombstones] of Object.entries(manifest.tombstones)) {
    it(`${entryImportPath(entry)}: every tombstone is a Tombstone type with its @deprecated message`, () => {
      const problems = tombstones.flatMap(({name, message}) => {
        const info = workspace[entry]?.[name]
        if (!info) return [`${name}: not exported from the built .d.ts`]
        if (!info.tombstone) return [`${name}: exported, but not as a tombstone`]
        if (info.deprecated !== message) {
          return [`${name}: @deprecated is ${JSON.stringify(info.deprecated)}`]
        }
        const {typeMessage} = info
        if (NEVER_TOMBSTONES[entry]?.includes(name)) {
          return typeMessage
            ? [`${name}: typed Tombstone<'…'>, but generate.mjs keeps it never`]
            : []
        }
        if (!typeMessage) return [`${name}: its type is not Tombstone<'…'>`]
        const movedTo = /^Moved to (`[^`]+`)/.exec(message)?.[1]
        return [
          !typeMessage.startsWith(`\`${name}\` `) && 'the Tombstone message does not open with it',
          !typeMessage.includes(`\`${entryImportPath(entry)}\``) &&
            'the Tombstone message does not name the entry it left',
          movedTo &&
            !typeMessage.includes(movedTo) &&
            `the Tombstone message does not name ${movedTo}`,
          `Tombstone<${JSON.stringify(typeMessage)}>`.length > MAX_PRINTED_TYPE_LENGTH &&
            'the Tombstone message is too long for TypeScript to print in full',
        ].flatMap((problem) => (problem ? [`${name}: ${problem}`] : []))
      })
      expect(
        problems,
        'Rebuild with `pnpm --filter sanity build` after running ' +
          '`node packages/sanity/src/_exports/tombstones/generate.mjs`.',
      ).toEqual([])
    })

    it(`${entryImportPath(entry)}: no tombstone is a runtime export`, () => {
      const libDir = path.join(WORKSPACE_PACKAGE_DIR, 'lib')
      const entryJs = path.relative(
        libDir,
        path.join(WORKSPACE_PACKAGE_DIR, exports[entry].default),
      )
      const leaked = tombstones
        .filter(({name}) => jsExportsName(libDir, entryJs, name))
        .map(({name}) => name)
      expect(leaked, 'Tombstones must be type-only and never emit JavaScript.').toEqual([])
    })
  }

  it('the internals entry, its subpaths, sanity/_singletons and sanity/_unstable-embedded have no tombstones', () => {
    const exemptTombstones = Object.entries(workspace)
      .filter(([entry]) => isTombstoneExemptEntry(entry))
      .flatMap(([entry, names]) =>
        Object.entries(names)
          .filter(([, info]) => info.tombstone)
          .map(([name]) => `${entryImportPath(entry)}: ${name}`),
      )
    expect(
      [...Object.keys(manifest.tombstones).filter(isTombstoneExemptEntry), ...exemptTombstones],
      'Their exports never followed semver and can change or disappear in any release, so remove ' +
        'these tombstones from `packages/sanity/src/_exports/tombstones/manifest.json` and the ' +
        'generated block of the barrel.',
    ).toEqual([])
  })

  it('no tombstone sends anyone to sanity/_unstable-embedded', () => {
    expect(
      Object.entries(manifest.tombstones).flatMap(([entry, tombstones]) =>
        tombstones
          .filter(({message}) => message.includes('_unstable-embedded'))
          .map(({name}) => `${entryImportPath(entry)}: ${name}`),
      ),
      'That entry serves one embedding use case and is not a migration target. Say the name ' +
        'was removed, or point at a stable entry that exports it.',
    ).toEqual([])
  })

  it('a tombstone that sends anyone to sanity/_singletons names the import', () => {
    expect(
      Object.entries(manifest.tombstones).flatMap(([entry, tombstones]) =>
        tombstones
          .filter(
            ({message}) =>
              message.includes('_singletons') &&
              !parseReplacementImports(message).some(
                ({importPath}) => importPath === 'sanity/_singletons',
              ),
          )
          .map(({name}) => `${entryImportPath(entry)}: ${name}`),
      ),
      'Point at a name it exports, as "Import `{Name}` from `sanity/_singletons`" or "Use `Name` ' +
        'from `sanity/_singletons`", so the replacement check can verify it.',
    ).toEqual([])
  })

  it('every replacement import a message names is exported by the entry it names', () => {
    expect(
      findBrokenReplacementImports({workspace, manifest}).map(
        ({entry, name, replacement, reason}) =>
          `${name} in ${entryImportPath(entry)}: ${replacement}: ${reason}`,
      ),
      'Point the message at an entry that exports the name and run ' +
        '`node packages/sanity/src/_exports/tombstones/generate.mjs`.',
    ).toEqual([])
  })

  it(
    'every value a movedToPackages package exports points at that package',
    {timeout: DTS_PARSE_TIMEOUT},
    () => {
      expect(
        findMissingMovedToPackageHints({
          packages: readMovedToPackageSurfaces(manifest),
          manifest,
        }).map(
          ({entry, name, packageName}) =>
            `${name} in ${entryImportPath(entry)}: should point at ${packageName}`,
        ),
        'Run `node packages/sanity/src/_exports/tombstones/generate.mjs`, which points these ' +
          'messages at the package, then rebuild with `pnpm --filter sanity build`.',
      ).toEqual([])
    },
  )

  it('every typeOnly export is a type on its entry and a value on the entry it names', () => {
    expect(
      findBrokenTypeOnlyExports({workspace, manifest}).map(
        ({entry, name, reason}) => `${name} in ${entryImportPath(entry)}: ${reason}`,
      ),
      'Export the name with `export {type X}` from its entry and as a value from `valueFrom`, ' +
        'then rebuild with `pnpm --filter sanity build`.',
    ).toEqual([])
  })

  // Downloads and walks the published package's .d.ts, which takes longer than the default 5s.
  it(
    'cover every export the published baseline has and the workspace removed or moved',
    {timeout: 120_000},
    async () => {
      const {version, packageDir} = await fetchPublishedPackage()
      const published = readSurface(packageDir)
      const diff = diffSurfaces({published, workspace, manifest})
      const report = formatSurfaceDiff(diff, version)
      if (report) throw new Error(report)

      const kindMismatches = Object.entries(manifest.tombstones).flatMap(([entry, tombstones]) =>
        tombstones
          .filter(
            ({name, kind}) => published[entry]?.[name] && published[entry][name].kind !== kind,
          )
          .map(({name, kind}) => `${entryImportPath(entry)}: ${name} is a ${kind} tombstone`),
      )
      expect(
        kindMismatches,
        `A tombstone must have the kind sanity@${version} exported the name as (a value needs ` +
          '`export declare const`, a type `export type`).',
      ).toEqual([])
    },
  )
})

describe('newestTaggedVersion', () => {
  it('picks next while it runs ahead of latest', () => {
    expect(
      newestTaggedVersion({latest: '6.25.0', next: '6.26.0-next.116'}, ['latest', 'next']),
    ).toBe('6.26.0-next.116')
  })

  it('picks latest once next falls behind it', () => {
    expect(
      newestTaggedVersion({latest: '6.26.0', next: '6.26.0-next.116'}, ['latest', 'next']),
    ).toBe('6.26.0')
  })

  it('ignores a missing tag', () => {
    expect(newestTaggedVersion({latest: '6.25.0'}, ['latest', 'next'])).toBe('6.25.0')
  })
})

describe('diffSurfaces', () => {
  const real = {kind: 'value', tombstone: false, deprecated: undefined} as const
  const tombstone = {kind: 'value', tombstone: true, deprecated: 'Removed.'} as const
  const published: Surface = {
    '.': {kept: real, removed: real, moved: real, covered: real},
    './old': {thing: real},
  }

  it('reports removed and moved exports that no tombstone covers', () => {
    const diff = diffSurfaces({
      published,
      workspace: {'.': {kept: real, covered: tombstone}, './new': {moved: real}},
      manifest: {
        removedEntries: ['./old'],
        tombstones: {'.': [{name: 'covered', kind: 'value', message: 'Removed.'}]},
      },
    })
    expect(diff.missing).toEqual([
      {entry: '.', name: 'moved', kind: 'value', exportedFrom: ['./new'], unrelated: []},
      {entry: '.', name: 'removed', kind: 'value', exportedFrom: [], unrelated: []},
    ])
    expect(diff.stale).toEqual([])
    expect(formatSurfaceDiff(diff, '1.0.0')).toMatch(
      /- moved \(value\) from sanity: now exported from sanity\/new\. Add to "tombstones"\["\."\]: \{"name":"moved","kind":"value","message":"Moved to `sanity\/new`\./,
    )
  })

  it('reports entries removed without a removedEntries record', () => {
    const diff = diffSurfaces({
      published,
      workspace: {'.': {kept: real, removed: real, moved: real, covered: real}},
      manifest: {removedEntries: [], tombstones: {}},
    })
    expect(diff.missingEntries).toEqual(['./old'])
  })

  it('accepts a removedEntries record the published baseline no longer has', () => {
    const diff = diffSurfaces({
      published: {'.': {kept: real}},
      workspace: {'.': {kept: real}},
      manifest: {removedEntries: ['./old'], tombstones: {}},
    })
    expect(diff.missingEntries).toEqual([])
    expect(diff.staleRemovedEntries).toEqual([])
    expect(formatSurfaceDiff(diff, '7.0.0')).toBeUndefined()
  })

  it('reports tombstones that cover nothing', () => {
    const diff = diffSurfaces({
      published,
      workspace: {
        '.': {kept: real, removed: real, moved: real, covered: real, invented: tombstone},
      },
      manifest: {
        removedEntries: ['./old', '.'],
        tombstones: {
          '.': [
            {name: 'kept', kind: 'value', message: 'Removed.'},
            {name: 'invented', kind: 'value', message: 'Removed.'},
          ],
          './gone': [{name: 'thing', kind: 'value', message: 'Removed.'}],
        },
      },
    })
    expect(diff.stale).toEqual([
      {entry: '.', name: 'kept', reason: 'it is exported'},
      {entry: '.', name: 'invented', reason: 'the published package never exported it'},
      {entry: './gone', name: 'thing', reason: 'the workspace has no ./gone entry'},
    ])
    expect(diff.staleRemovedEntries).toEqual(['. (still exported)'])
  })

  it('demands no tombstones for the internals entry and rejects any it has', () => {
    const internals = './_dangerously_use_private_internals_that_do_not_follow_semver'
    const diff = diffSurfaces({
      published: {
        '.': {kept: real},
        [internals]: {removed: real, kept: real},
        [`${internals}/router`]: {removed: real},
      },
      workspace: {'.': {kept: real}, [internals]: {kept: real}},
      manifest: {
        removedEntries: [],
        tombstones: {[internals]: [{name: 'removed', kind: 'value', message: 'Removed.'}]},
      },
    })
    expect(diff.missing).toEqual([])
    expect(diff.missingEntries).toEqual([])
    expect(diff.stale).toEqual([
      {entry: internals, name: 'removed', reason: 'the internals entry never gets tombstones'},
    ])
  })

  it('demands no tombstones for sanity/_singletons and rejects any it has', () => {
    const diff = diffSurfaces({
      published: {'.': {kept: real}, './_singletons': {removed: real, kept: real}},
      workspace: {'.': {kept: real}, './_singletons': {kept: real}},
      manifest: {
        removedEntries: [],
        tombstones: {'./_singletons': [{name: 'removed', kind: 'value', message: 'Removed.'}]},
      },
    })
    expect(diff.missing).toEqual([])
    expect(diff.stale).toEqual([
      {entry: './_singletons', name: 'removed', reason: 'sanity/_singletons never gets tombstones'},
    ])
  })

  it('demands no tombstones for sanity/_unstable-embedded and rejects any it has', () => {
    const diff = diffSurfaces({
      published: {'.': {kept: real}, './_unstable-embedded': {removed: real, kept: real}},
      workspace: {'.': {kept: real}, './_unstable-embedded': {kept: real}},
      manifest: {
        removedEntries: [],
        tombstones: {
          './_unstable-embedded': [{name: 'removed', kind: 'value', message: 'Removed.'}],
        },
      },
    })
    expect(diff.missing).toEqual([])
    expect(diff.stale).toEqual([
      {
        entry: './_unstable-embedded',
        name: 'removed',
        reason: 'sanity/_unstable-embedded never gets tombstones',
      },
    ])
  })

  it('reports values that an entry now only exports as a type', () => {
    const typeOnly = {kind: 'type', tombstone: false, deprecated: undefined} as const
    const diff = diffSurfaces({
      published: {'.': {demoted: real, keptType: typeOnly}},
      workspace: {'.': {demoted: typeOnly, keptType: typeOnly}, './new': {demoted: real}},
      manifest: {removedEntries: [], tombstones: {}},
    })
    expect(diff.missing).toEqual([
      {
        entry: '.',
        name: 'demoted',
        kind: 'value',
        exportedFrom: ['./new'],
        unrelated: [],
        typeOnly: true,
      },
    ])
  })

  it('accepts values listed under typeOnly, and reports listed names that were never values', () => {
    const typeOnly = {kind: 'type', tombstone: false, deprecated: undefined} as const
    const diff = diffSurfaces({
      published: {'.': {demoted: real, keptType: typeOnly}},
      workspace: {'.': {demoted: typeOnly, keptType: typeOnly}, './new': {demoted: real}},
      manifest: {
        removedEntries: [],
        tombstones: {},
        typeOnly: {
          '.': [
            {name: 'demoted', valueFrom: './new'},
            {name: 'keptType', valueFrom: './new'},
          ],
        },
      },
    })
    expect(diff.missing).toEqual([])
    expect(diff.staleTypeOnly).toEqual([{entry: '.', name: 'keptType'}])
    expect(formatSurfaceDiff(diff, '1.0.0')).toMatch(/- keptType in sanity$/m)
  })

  it('reports tombstones that point at an entry which does not export the name', () => {
    const diff = diffSurfaces({
      published: {'.': {moved: real, removed: real}},
      workspace: {
        '.': {moved: tombstone, removed: tombstone},
        './old-home': {},
        './new-home': {moved: real},
      },
      manifest: {
        removedEntries: [],
        tombstones: {
          '.': [
            {name: 'moved', kind: 'value', message: 'Moved to `sanity/old-home`.'},
            {name: 'removed', kind: 'value', message: 'Removed.'},
          ],
        },
      },
    })
    expect(diff.misdirected).toEqual([
      {
        entry: '.',
        name: 'moved',
        kind: 'value',
        target: './old-home',
        exportedFrom: ['./new-home'],
      },
    ])
    expect(formatSurfaceDiff(diff, '1.0.0')).toMatch(
      /- moved in sanity points at sanity\/old-home, but it is exported from sanity\/new-home\. Suggested: "Moved to `sanity\/new-home`\./,
    )
  })

  it('reports tombstones that point at an entry exporting a different type of that name', () => {
    const typed = (...shape: string[]) => ({...real, kind: 'type', shape}) as const
    const diff = diffSurfaces({
      published: {
        '.': {
          Same: typed('id', 'author', 'timestamp'),
          Other: typed('id', 'author', 'timestamp'),
          Gone: typed('id', 'author', 'timestamp'),
        },
      },
      workspace: {
        '.': {Same: tombstone, Other: tombstone, Gone: tombstone},
        './new': {
          Same: typed('id', 'author', 'timestamp', 'added'),
          Other: typed('id', 'mutations', 'type'),
          Gone: typed('mutations', 'type'),
        },
      },
      manifest: {
        removedEntries: [],
        tombstones: {
          '.': [
            {name: 'Same', kind: 'type', message: 'Moved to `sanity/new`.'},
            {name: 'Other', kind: 'type', message: 'Moved to `sanity/new`.'},
            {name: 'Gone', kind: 'type', message: 'Removed in v7.'},
          ],
        },
      },
    })
    expect(diff.unrelated).toEqual([{entry: '.', name: 'Other', target: './new'}])
    expect(diff.misdirected).toEqual([])
    expect(formatSurfaceDiff(diff, '1.0.0')).toMatch(
      /- Other in sanity points at sanity\/new, whose Other is not the type sanity@1\.0\.0 exported/,
    )
  })

  it('suggests a removal when the only export of the name is an unrelated type', () => {
    const typed = (...shape: string[]) => ({...real, kind: 'type', shape}) as const
    const diff = diffSurfaces({
      published: {'.': {Name: typed('a', 'b', 'c')}},
      workspace: {'.': {}, './new': {Name: typed('x', 'y', 'z')}},
      manifest: {removedEntries: [], tombstones: {}},
    })
    expect(diff.missing).toEqual([
      {entry: '.', name: 'Name', kind: 'type', exportedFrom: [], unrelated: ['./new']},
    ])
    expect(formatSurfaceDiff(diff, '1.0.0')).toMatch(
      /Add to "tombstones"\["\."\]: \{"name":"Name","kind":"type","message":"Removed in v7\. <Delete the usage: [^>]*> `sanity\/new` exports an unrelated `Name`\./,
    )
  })
})

describe('isSameType', () => {
  it('accepts declarations that share at least half the names of the smaller one', () => {
    expect(isSameType(['a', 'b', 'c'], ['a', 'b', 'c', 'd', 'e', 'f'])).toBe(true)
    expect(isSameType(['a', 'b'], ['a', 'x', 'y', 'z'])).toBe(true)
    expect(isSameType(['a', 'b', 'c'], ['a', 'x', 'y'])).toBe(false)
    expect(isSameType(['a', 'b'], ['x', 'y'])).toBe(false)
  })

  it('never tells apart declarations without a shape', () => {
    expect(isSameType(undefined, ['a'])).toBe(true)
    expect(isSameType(['a'], [])).toBe(true)
  })
})

describe('findBrokenReplacementImports', () => {
  const real = {kind: 'value', tombstone: false, deprecated: undefined} as const
  const tombstone = {kind: 'value', tombstone: true, deprecated: 'Removed.'} as const
  const workspace: Surface = {
    '.': {gone: tombstone, useIt: real},
    './internals': {useIt: real, useItLegacy: real},
    './internals/2': {useIt: real, useItLegacy: real, lazyOnly: real},
  }

  it('parses names, lists, hooks and "the same entry"', () => {
    expect(
      parseReplacementImports(
        'Use `a` and `b` from `sanity/x`. Or the `c` hook from `sanity/y`, then `{d}` from the same entry. Not `e` from `@sanity/types`.',
      ),
    ).toEqual([
      {names: ['a', 'b'], importPath: 'sanity/x'},
      {names: ['c'], importPath: 'sanity/y'},
      {names: ['d'], importPath: 'sanity/y'},
    ])
  })

  it('reports a name its entry does not export, including through "the same entry"', () => {
    const message =
      'Removed. Use `lazyOnly` from `sanity/internals` or `useIt` from `sanity/internals`, and `useItLegacy` from the same entry.'
    expect(
      findBrokenReplacementImports({
        workspace,
        manifest: {removedEntries: [], tombstones: {'.': [{name: 'gone', kind: 'value', message}]}},
      }),
    ).toEqual([
      {
        entry: '.',
        name: 'gone',
        replacement: 'lazyOnly',
        importPath: 'sanity/internals',
        reason: 'sanity/internals does not export lazyOnly',
      },
    ])
  })

  it('reports names that the entry only tombstones, and entries the workspace lacks', () => {
    const message = 'Use `gone` from `sanity`, or `useIt` from `sanity/missing`.'
    expect(
      findBrokenReplacementImports({
        workspace,
        manifest: {removedEntries: [], tombstones: {'.': [{name: 'gone', kind: 'value', message}]}},
      }).map(({reason}) => reason),
    ).toEqual(['sanity does not export gone', 'the workspace has no sanity/missing entry'])
  })

  it('reports "the same entry" without a preceding entry', () => {
    expect(
      findBrokenReplacementImports({
        workspace,
        manifest: {
          removedEntries: [],
          tombstones: {
            '.': [{name: 'gone', kind: 'value', message: 'Use `useIt` from the same entry.'}],
          },
        },
      }).map(({reason}) => reason),
    ).toEqual(['the message says "the same entry" but names no entry before it'])
  })
})

describe('findMissingMovedToPackageHints', () => {
  const value = {kind: 'value', tombstone: false, deprecated: undefined} as const
  const type = {kind: 'type', tombstone: false, deprecated: undefined} as const
  const packages: {packageName: string; entry: string; surface: Surface}[] = [
    {packageName: '@sanity/types', entry: '.', surface: {'.': {typed: value, shared: value}}},
    {
      packageName: '@sanity/client/csm',
      entry: './csm',
      surface: {
        '.': {isTimeoutError: value},
        './csm': {getDraftId: value, shared: value, Id: type},
      },
    },
  ]
  const tombstone = (name: string, message: string, kind: 'value' | 'type' = 'value') => ({
    name,
    kind,
    message,
  })

  it('reports values a package exports whose message does not point at it, first package first', () => {
    expect(
      findMissingMovedToPackageHints({
        packages,
        manifest: {
          removedEntries: [],
          tombstones: {
            '.': [
              tombstone('typed', 'Removed in v7.'),
              tombstone('getDraftId', 'Removed in v7.'),
              tombstone('shared', 'Import `{shared}` from `@sanity/client/csm` instead.'),
              tombstone('Id', 'Removed in v7.', 'type'),
              tombstone('other', 'Removed in v7.'),
            ],
            './structure': [
              tombstone('getDraftId', 'Import `{getDraftId}` from `@sanity/client/csm` instead.'),
              tombstone('isTimeoutError', 'Removed in v7.'),
            ],
          },
        },
      }),
    ).toEqual([
      {entry: '.', name: 'typed', packageName: '@sanity/types'},
      {entry: '.', name: 'getDraftId', packageName: '@sanity/client/csm'},
      {entry: '.', name: 'shared', packageName: '@sanity/types'},
    ])
  })
})

describe('findBrokenTypeOnlyExports', () => {
  const value = {kind: 'value', tombstone: false, deprecated: undefined} as const
  const type = {kind: 'type', tombstone: false, deprecated: undefined} as const
  const tombstone = {kind: 'value', tombstone: true, deprecated: 'Moved.'} as const

  it('reports names that are not type-only on their entry, or not values where they moved', () => {
    expect(
      findBrokenTypeOnlyExports({
        workspace: {
          '.': {moved: type, stillValue: value, gone: tombstone, typeEverywhere: type},
          './internals': {moved: value, stillValue: value, gone: value, typeEverywhere: type},
        },
        manifest: {
          removedEntries: [],
          tombstones: {},
          typeOnly: {
            '.': ['moved', 'stillValue', 'gone', 'typeEverywhere', 'absent'].map((name) => ({
              name,
              valueFrom: './internals',
            })),
            './missing': [{name: 'moved', valueFrom: './internals'}],
          },
        },
      }),
    ).toEqual([
      {entry: '.', name: 'stillValue', reason: 'sanity still exports it as a value'},
      {entry: '.', name: 'gone', reason: 'sanity does not export it'},
      {
        entry: '.',
        name: 'typeEverywhere',
        reason: 'sanity/internals does not export it as a value',
      },
      {entry: '.', name: 'absent', reason: 'sanity does not export it'},
      {entry: './missing', name: 'moved', reason: 'the workspace has no sanity/missing entry'},
    ])
  })
})
