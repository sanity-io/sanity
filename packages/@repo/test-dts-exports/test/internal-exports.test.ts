/**
 * `sanity/_dangerously_use_private_internals_that_do_not_follow_semver` is the canonical import
 * path for everything the Studio exports as an implementation detail. The public entries hide
 * the *runtime* ones. Studio 6 kept the ones published plugins import on the public entries too,
 * because a missing named export is an ESM *link* error that stops the studio booting, and
 * auto-updating studios pick up a minor without a rebuild; Studio 7 drops them.
 *
 * Two invariants, both checked against the built `.d.ts` files so they see what consumers see
 * (including symbols that reach a barrel through intermediate re-exports):
 *
 * 1. **Explicit compatibility list.** Every `@internal` *runtime* declaration still reachable from
 *    a public entry is listed in `KEPT_FOR_COMPATIBILITY` below, with the reason. A new one cannot
 *    appear by accident, and the list is the removal checklist for the next major.
 * 2. **No stale list entries.**
 *
 * Whether a public entry may export an `@internal` declaration at all, type or value, is the
 * export rules' call: `test/export-rules.test.ts` fails one that is neither `@deprecated` nor
 * allow-listed with a reason and a ticket.
 *
 * Type-only declarations — interfaces and `type` aliases — are deliberately *not* governed by the
 * list. Per SAPP-4893, exports move for two reasons: bundle size, which only applies to runtime
 * exports because types compile away, and discouraging use. A type costs nothing at cold start,
 * so moving one buys no bytes and only costs breakage. They stay on the entry that exported them.
 * A type moves only when it describes
 * something nobody outside Sanity should need, and even then leaving it is acceptable.
 * `sanity/structure`, `sanity/router` and `sanity/presentation` are the exception: Studio 7 moves
 * their types too, to subpaths of the internals entry (see the last test in this file).
 *
 * Nothing exported from an internals entry is tagged `@public`, `@beta` or `@alpha` either, which
 * `test/export-rules.test.ts` checks for every internals entry.
 *
 * Symbols re-exported from dependencies are skipped: their release tags belong to the dependency.
 */
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {type ExportedDeclarations, Node, Project} from 'ts-morph'
import {beforeAll, describe, expect, test} from 'vitest'

import {readV6Surface} from '../export-changes/report'
import {isTombstoneDeclaration} from '../tombstones/surface.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const sanityLibDir = path.resolve(__dirname, '../../../sanity/lib')

const PUBLIC_ENTRIES = {
  'sanity': 'index.d.ts',
  'sanity/structure': 'structure.d.ts',
  'sanity/router': 'router.d.ts',
  'sanity/presentation': 'presentation.d.ts',
  'sanity/i18n': 'i18n.d.ts',
}

/**
 * `@internal` *runtime* declarations that stay reachable from a public entry, and why.
 *
 * Studio v7 keeps only the path helpers: the other names v6 kept for published plugins are only on
 * the internals entry, so a plugin that still imports one from a public entry fails to link until it
 * moves the import. Type-only declarations are not listed here — see the note at the top of the file.
 */
const KEPT_FOR_COMPATIBILITY: Record<string, Readonly<Record<string, string>>> = {
  sanity: {
    pathToString:
      'Published plugins, first-party ones among them, import it from `sanity` in code a studio config loads before sign-in.',
    stringToPath:
      'Published plugins, first-party ones among them, import it from `sanity` in code a studio config loads before sign-in.',
  },
}

function isInternal(declaration: ExportedDeclarations): boolean {
  const docs = Node.isVariableDeclaration(declaration)
    ? (declaration.getVariableStatement()?.getJsDocs() ?? [])
    : Node.isJSDocable(declaration)
      ? declaration.getJsDocs()
      : []
  return docs.some((doc) => doc.getTags().some((tag) => tag.getTagName() === 'internal'))
}

function ownDeclarations(declarations: ExportedDeclarations[]): ExportedDeclarations[] {
  return declarations.filter((declaration) =>
    declaration.getSourceFile().getFilePath().startsWith(sanityLibDir),
  )
}

/**
 * An interface or a `type` alias: it exists only in the type system, so a public entry can keep
 * exporting it without costing a studio any bytes at cold start.
 */
function isTypeOnly(declarations: ExportedDeclarations[]): boolean {
  return declarations.every(
    (declaration) =>
      Node.isInterfaceDeclaration(declaration) || Node.isTypeAliasDeclaration(declaration),
  )
}

/** Binding the built `.d.ts` files and the chunks they import takes seconds on a CI runner. */
const DTS_PARSE_TIMEOUT = 60_000

describe('the public compatibility list is explicit', () => {
  const project = new Project({skipAddingFilesFromTsConfig: true})

  for (const [entry, dtsFile] of Object.entries(PUBLIC_ENTRIES)) {
    const kept = KEPT_FOR_COMPATIBILITY[entry] ?? {}

    test(
      `${entry} keeps only the listed @internal runtime declarations`,
      {timeout: DTS_PARSE_TIMEOUT},
      () => {
        const sourceFile = project.addSourceFileAtPath(path.join(sanityLibDir, dtsFile))
        const unlisted: string[] = []
        for (const [name, declarations] of sourceFile.getExportedDeclarations()) {
          if (name in kept) continue
          const own = ownDeclarations(declarations)
          if (own.length === 0 || !own.some(isInternal)) continue
          // Types compile away, so they are free to stay here; only runtime exports cost bytes.
          if (isTypeOnly(own)) continue
          unlisted.push(name)
        }
        expect(
          unlisted,
          `\`${entry}\` exports @internal runtime declarations that are not in KEPT_FOR_COMPATIBILITY. Either move them to the internals entry, or add them to the list with the package that needs them. (Interfaces and type aliases do not need listing.)`,
        ).toEqual([])
      },
    )

    test(`${entry}'s compatibility list has no stale entries`, {timeout: DTS_PARSE_TIMEOUT}, () => {
      const sourceFile = project.addSourceFileAtPath(path.join(sanityLibDir, dtsFile))
      const exported = new Set(sourceFile.getExportedDeclarations().keys())
      const stale = Object.keys(kept).filter((name) => !exported.has(name))
      expect(
        stale,
        `KEPT_FOR_COMPATIBILITY lists names \`${entry}\` no longer exports. Drop them from the list.`,
      ).toEqual([])
    })
  }
})

/**
 * Studio 7 keeps implementation details off `sanity/structure`, `sanity/router` and
 * `sanity/presentation`, types included: whatever is tagged `@internal`, or `@hidden` or
 * `@deprecated` without a release tag, is exported from the matching subpath of the internals
 * entry instead (a `@hidden @beta` name is public API and stays on the subpath), and the
 * public entry keeps a `never` tombstone that names the new path (`test/tombstones.test.ts` covers
 * those). Unlike the checks above, this covers declarations re-exported from dependencies too,
 * because the entry decides what it re-exports. What the internals subpaths may export is checked
 * by `test/export-rules.test.ts`. A type-only export v6 has on the same entry tagged `@internal`
 * stays there with that tag (2 Dec ruling, `export-rules/typeOnly.ts`).
 */
const PRIVATE_SUBPATHS = {
  'sanity/structure': 'structure',
  'sanity/router': 'router',
  'sanity/presentation': 'presentation',
} as const

const PRIVATE_TAGS = new Set(['internal', 'hidden', 'deprecated'])

function privateTagsOf(declaration: ExportedDeclarations): string[] {
  const docs = Node.isVariableDeclaration(declaration)
    ? (declaration.getVariableStatement()?.getJsDocs() ?? [])
    : Node.isJSDocable(declaration)
      ? declaration.getJsDocs()
      : []
  const tags = docs.flatMap((doc) => doc.getTags().map((tag) => tag.getTagName()))
  // `@hidden` and `@deprecated` names that carry a release tag (`@hidden @beta`) are public API
  const released = tags.some((tag) => tag === 'public' || tag === 'beta' || tag === 'alpha')
  return tags.filter((tag) => PRIVATE_TAGS.has(tag) && (tag === 'internal' || !released))
}

describe('structure, router and presentation keep their internals on subpaths', () => {
  /**
   * Built `.d.ts` file → export name → whether one of its declarations has a private tag.
   * Tombstones are left out.
   */
  const privacyByFile = new Map<string, Map<string, boolean>>()
  const exportsOf = (dtsFile: string, isPrivate: boolean) =>
    [...(privacyByFile.get(dtsFile) ?? [])]
      .filter(([, privateExport]) => privateExport === isPrivate)
      .map(([name]) => name)

  beforeAll(() => {
    const project = new Project({skipAddingFilesFromTsConfig: true})
    const v6 = readV6Surface()
    for (const [entry, subpath] of Object.entries(PRIVATE_SUBPATHS)) {
      const dtsFile = `${subpath}.d.ts`
      const sourceFile = project.addSourceFileAtPath(path.join(sanityLibDir, dtsFile))
      const internalOnV6 = (name: string) => {
        const facts = v6.get(entry)?.get(name)
        return facts?.kind === 'type' && facts.tag === 'internal'
      }
      privacyByFile.set(
        dtsFile,
        new Map(
          [...sourceFile.getExportedDeclarations()]
            .filter(([, declarations]) => !declarations.every(isTombstoneDeclaration))
            .map(([name, declarations]) => [
              name,
              declarations.some((declaration) => privateTagsOf(declaration).length > 0) &&
                !(isTypeOnly(declarations) && internalOnV6(name)),
            ]),
        ),
      )
    }
  }, DTS_PARSE_TIMEOUT)

  for (const [entry, subpath] of Object.entries(PRIVATE_SUBPATHS)) {
    const internalsSubpath = `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/${subpath}`

    test(`${entry} exports nothing private`, () => {
      expect(
        exportsOf(`${subpath}.d.ts`, true),
        `Move these exports to \`${internalsSubpath}\` and leave a tombstone on \`${entry}\`.`,
      ).toEqual([])
    })
  }
})
