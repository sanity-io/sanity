/**
 * The export rules of the `sanity` package, applied to its built `.d.ts` and `.js` files. This file
 * is the same on the v6 and v7 branches: what differs between them is which major a branch is and
 * which entries exist (`entries.ts`), what is allow-listed (`allowList.ts`), and which violations
 * are still being burned down (`baseline.json`).
 *
 * Shared rules:
 *
 * - Every entry in `packages/sanity/package.json#exports` is declared `public` or `internal`, and
 *   the declaration has to agree with the classification below, so a new entry fails until
 *   someone decides.
 * - The internals entry and its subpaths, `sanity/_internal`, `sanity/_singletons`,
 *   `sanity/_unstable-embedded` and `sanity/cli` are internal. Every other entry is public.
 * - Every declaration of an export, and every signature of an overloaded function, has a TSDoc
 *   tag. One without any counts as `@internal` in every other rule, and the fix is tagging it
 *   `@internal`.
 * - A public entry exports nothing tagged `@internal`, unless it is also `@deprecated` or it is
 *   allow-listed with a reason and the Linear ticket that decides its release tag. `@hidden` is
 *   not `@internal`. On v7, a type-only export the same entry has on v6 tagged `@internal` keeps
 *   that tag (2 Dec ruling).
 * - An internal entry exports nothing tagged `@public`, `@beta` or `@alpha`. The internals entry
 *   and its subpaths allow no exceptions; the other internal entries accept allow-listed names
 *   with a reason.
 * - Every name the internals entry and its subpaths export from `packages/sanity/src` is tagged
 *   `@internal`, with no exceptions.
 * - A name moved or removed within the internals entry and its subpaths never gets a tombstone, so
 *   those entries export no tombstones at all.
 * - `…/structure`, `…/router` and `…/presentation` export only names that a module under
 *   `packages/sanity/src/structure`, `src/router` and `src/presentation` declares, read from the
 *   source barrels.
 * - Rules on duplicate exports never apply to `sanity/_unstable-embedded` or `sanity/dashboard`,
 *   and `sanity` may share the draft id helpers with the internals entry (`ROOT_AND_INTERNALS_NAMES`).
 * - The tag rules, and the tag comparison between the majors, never apply to `sanity/_singletons`
 *   or `sanity/_unstable-embedded`. Both are internal, but `sanity/_singletons` exports names that
 *   other code is typed with, which may carry any release tag, and `sanity/_unstable-embedded`
 *   re-exports whatever its embedding use case needs.
 *
 * Rules that compare the two majors, reading the other major's branch through git rather than npm.
 * They depend on both branches, so pull requests only report them and the release check enforces
 * them:
 *
 * - Everything the internals entry and its subpaths export on v6 exists at the same entry on v7.
 *   v7 may export more.
 * - A name v7 exports from any entry, and v6 exports anywhere, is on v6 at that same entry, with
 *   the same kind, and a value is there at runtime. A name v6 exports nowhere is new on v7.
 * - v7's internals entry and its subpaths export no type-only export that v6 exports from a
 *   public entry, with no exceptions.
 * - A name both majors export has a release tag on v7 at least as wide as on v6: v7 may graduate
 *   `@internal` to `@beta` or `@public` and `@beta` to `@public`, and never the other way. A name
 *   the internals entry or its subpaths export on both majors is not compared: nothing there
 *   follows semver, whatever its tag.
 *
 * Type-only exports, the names an entry's built JavaScript does not export at runtime, cost
 * nothing at runtime, so only runtime exports move:
 *
 * - v6 applies no tag rule and no duplicate rule to a type-only export, so it needs no exception
 *   there.
 * - v7 applies every rule to it, and the allow list exempts none: a type-only export that has to
 *   stay where it is changes its release tag instead (`@internal` to `@hidden @alpha`).
 * - v7's internals entry and its subpaths export no type-only export that a public entry has a
 *   tombstone for, with no exceptions: a type stays at its entry, or is removed.
 *
 * Rules only v7 applies:
 *
 * - A runtime export of the internals entry or its subpaths is a runtime export of no other entry,
 *   except `sanity/_unstable-embedded` or an allow-listed name with a reason.
 *
 * "Exports" are runtime values and types alike, including names an entry re-exports from a
 * dependency. The tag rules apply only to names that `packages/sanity/src` declares: a name with a
 * declaration in another package (`@sanity/types`, `@sanity/client`, anything in node_modules) is
 * not actionable here, so no tag rule applies to it. Neither does one declared inside a
 * `declare module` block, which augments another module rather than declaring an export of
 * `sanity`. `sanity/bundle.css` and `sanity/package.json` are not modules, so no rule reads them.
 */
import {execFileSync} from 'node:child_process'

import {type ExportedDeclarations, Node, type SourceFile, ts} from 'ts-morph'

type EntryClass = 'public' | 'internal'

/** Every entry of `packages/sanity/package.json#exports`, keyed like `sanity` or `sanity/router`. */
export type EntryDeclarations = Readonly<Record<string, EntryClass>>

/** Allow-listed names by entry, each with its reason and, optionally, the Linear ticket behind it. */
type Reasons = Readonly<
  Record<string, Readonly<Record<string, {readonly reason: string; readonly ticket?: string}>>>
>

export interface ExportRulesAllowList {
  /** `@internal` names that a public entry may export until the ticket decides their release tag. */
  internalOnPublicEntries: Readonly<
    Record<string, Readonly<Record<string, {readonly reason: string; readonly ticket: string}>>>
  >
  /** `@public`, `@beta` or `@alpha` names that an internal entry other than the internals entry may export. */
  publicOnInternalEntries: Reasons
  /**
   * Runtime exports of the internals entry or its subpaths that another entry also exports at
   * runtime, keyed by that other entry. Only v7 reads this list.
   */
  runtimeDuplicates: Reasons
  /**
   * Names exported from more than one entry, keyed by the entry of a copy that is neither its home
   * nor `@deprecated`, with the reason it stays ("re-exported for historical reasons").
   */
  duplicates: Reasons
}

/**
 * The major a branch releases, declared in the branch's own `entries.ts`. Named by major rather
 * than by branch, since the branches are renamed when v7 ships: `next-major` becomes `main`, and
 * today's `main` becomes `v6`.
 */
export type Major = 'v6' | 'v7'

export const INTERNALS_ENTRY = 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver'
const EMBEDDED_ENTRY = 'sanity/_unstable-embedded'
const OTHER_INTERNAL_ENTRIES = [
  'sanity/_internal',
  'sanity/_singletons',
  EMBEDDED_ENTRY,
  'sanity/cli',
]
/** Internal entries no tag rule applies to, so their exports may carry any release tag. */
const TAG_EXEMPT_ENTRIES = ['sanity/_singletons', EMBEDDED_ENTRY]
/** Entries the rules on duplicate exports never apply to: they may share names with any entry. */
const DUPLICATE_EXEMPT_ENTRIES = new Set([EMBEDDED_ENTRY, 'sanity/dashboard'])
/**
 * Runtime exports `sanity` shares with the internals entry by ruling (2 Dec): v7 keeps the draft
 * id helpers on `sanity` as v6 has them, and the frozen internals contract keeps them on the
 * internals entry.
 */
const ROOT_AND_INTERNALS_NAMES: ReadonlySet<string> = new Set([
  'getDraftId',
  'getPublishedId',
  'getVersionFromId',
  'getVersionId',
  'isDraftId',
  'isPublishedId',
  'isVersionId',
])
const PUBLIC_RELEASE_TAGS = ['public', 'beta', 'alpha']
const TICKET = /^[A-Z]+-\d+$/

/**
 * Stands in a set of names for everything another package exports, when an entry re-exports all
 * of a package the reader cannot follow, so no rule claims a name is missing there.
 */
export const OPAQUE_STAR = '*'

/** A declaration's release level, from the narrowest to the widest. */
export type ReleaseTag = 'internal' | 'alpha' | 'beta' | 'public'
const RELEASE_ORDER: readonly ReleaseTag[] = ['internal', 'alpha', 'beta', 'public']

/** The release level of every name of each entry, by entry. */
export type ReleaseLevels = ReadonlyMap<string, ReadonlyMap<string, ReleaseTag>>

/**
 * The release level of a name from the tags of each of its declarations. `@internal` wins over
 * any other release tag, a declaration without a release tag counts as `@internal`, and a name
 * whose declarations differ takes the narrowest.
 */
export function releaseLevel(declarationTags: readonly ReadonlySet<string>[]): ReleaseTag {
  if (declarationTags.length === 0) return 'internal'
  let narrowest = RELEASE_ORDER.length - 1
  for (const tags of declarationTags) {
    const level = tags.has('internal')
      ? 0
      : Math.max(0, ...RELEASE_ORDER.map((tag, index) => (tags.has(tag) ? index : 0)))
    narrowest = Math.min(narrowest, level)
  }
  return RELEASE_ORDER[narrowest]!
}

/** Entries that ship a stylesheet or the manifest rather than a module, which no rule is about. */
const SKIPPED_ENTRIES = ['sanity/bundle.css', 'sanity/package.json']

const ALLOW_LIST_PATH = 'packages/@repo/test-dts-exports/export-rules/allowList.ts'
const ENTRIES_PATH = 'packages/@repo/test-dts-exports/export-rules/entries.ts'

/** The internals subpaths that export only what one folder of `packages/sanity/src` declares. */
const FOLDER_ENTRIES: Readonly<Record<string, string>> = {
  [`${INTERNALS_ENTRY}/structure`]: 'packages/sanity/src/structure/',
  [`${INTERNALS_ENTRY}/router`]: 'packages/sanity/src/router/',
  [`${INTERNALS_ENTRY}/presentation`]: 'packages/sanity/src/presentation/',
}

/** The source folder whose declarations are all an internals subpath may export, if it has one. */
export function folderOf(entry: string): string | undefined {
  return FOLDER_ENTRIES[entry]
}

/** The internals entry and its subpaths, where no public export is ever allowed. */
export function isInternalsEntry(entry: string): boolean {
  return entry === INTERNALS_ENTRY || entry.startsWith(`${INTERNALS_ENTRY}/`)
}

/** Whether the tag rules, and the tag comparison between the majors, apply to an entry. */
function tagRulesApplyTo(entry: string): boolean {
  return !TAG_EXEMPT_ENTRIES.includes(entry)
}

export function classOf(entry: string): EntryClass {
  return isInternalsEntry(entry) || OTHER_INTERNAL_ENTRIES.includes(entry) ? 'internal' : 'public'
}

interface PackageEntry {
  /** Like `sanity` or `sanity/router`. */
  entry: string
  /** The built declaration file relative to the package, or `null` for entries without one. */
  dts: string | null
}

type ExportTarget = string | null | {[condition: string]: ExportTarget}

interface PackageManifest {
  exports?: Record<string, ExportTarget>
  publishConfig?: {exports?: Record<string, ExportTarget>}
}

function pathFor(target: ExportTarget, conditions: readonly string[]): string | null {
  if (typeof target === 'string') return target
  if (!target) return null
  for (const condition of conditions) {
    const found = pathFor(target[condition] ?? null, conditions)
    if (found) return found
  }
  return null
}

function entryName(subpath: string): string {
  return subpath === '.' ? 'sanity' : `sanity/${subpath.replace(/^\.\//, '')}`
}

/**
 * The module entries of the package manifest, read from `publishConfig.exports` when it has one.
 * `sanity/bundle.css` and `sanity/package.json` are left out.
 */
export function readPackageEntries(manifest: PackageManifest): PackageEntry[] {
  const exportsMap = manifest.publishConfig?.exports ?? manifest.exports ?? {}
  return Object.entries(exportsMap).flatMap(([subpath, target]) => {
    if (SKIPPED_ENTRIES.includes(entryName(subpath))) return []
    const file = pathFor(target, ['types', 'import', 'default', 'require'])
    const dts = file?.endsWith('.d.ts')
      ? file
      : file?.endsWith('.js')
        ? file.replace(/\.js$/, '.d.ts')
        : null
    return [{entry: entryName(subpath), dts}]
  })
}

/** Problems with the entry declarations: undeclared or stale entries, and classes that disagree with the rules. */
export function checkEntryDeclarations(
  entries: readonly string[],
  declarations: EntryDeclarations,
): string[] {
  const problems: string[] = []
  for (const entry of entries) {
    const declared = declarations[entry]
    if (!declared) {
      problems.push(
        `\`${entry}\` is in packages/sanity/package.json#exports but not in ${ENTRIES_PATH}. Declare it \`public\` or \`internal\`.`,
      )
    } else if (declared !== classOf(entry)) {
      problems.push(
        `\`${entry}\` is declared \`${declared}\` in ${ENTRIES_PATH}, but the export rules make it \`${classOf(entry)}\`.`,
      )
    }
  }
  for (const entry of Object.keys(declarations)) {
    if (!entries.includes(entry)) {
      problems.push(
        `${ENTRIES_PATH} declares \`${entry}\`, which packages/sanity/package.json#exports no longer has. Remove it.`,
      )
    }
  }
  return problems
}

/** Problems with the allow list itself: unknown entries, entries of the wrong class, missing reasons or tickets. */
export function checkAllowList(
  allowList: ExportRulesAllowList,
  declarations: EntryDeclarations,
): string[] {
  const problems: string[] = []
  const needsText = (list: string, entry: string, name: string, text: string, what: string) => {
    if (!text.trim()) problems.push(`\`${list}\`: \`${entry}\`: \`${name}\` needs ${what}.`)
  }
  const needsReason = (
    list: string,
    entry: string,
    name: string,
    {reason, ticket}: {reason: string; ticket?: string},
  ) => {
    needsText(list, entry, name, reason, 'a reason')
    if (ticket !== undefined && !TICKET.test(ticket)) {
      problems.push(
        `\`${list}\`: \`${entry}\`: \`${name}\` has the ticket \`${ticket}\`, which is not a Linear ticket like \`SAPP-1234\`.`,
      )
    }
  }
  for (const [entry, names] of Object.entries(allowList.internalOnPublicEntries)) {
    if (declarations[entry] !== 'public') {
      problems.push(
        `\`internalOnPublicEntries\` lists \`${entry}\`, which is not a declared public entry.`,
      )
    }
    for (const [name, {reason, ticket}] of Object.entries(names)) {
      needsText('internalOnPublicEntries', entry, name, reason, 'a reason')
      if (!TICKET.test(ticket)) {
        problems.push(
          `\`internalOnPublicEntries\`: \`${entry}\`: \`${name}\` needs the Linear ticket that decides its release tag, like \`SAPP-1234\`.`,
        )
      }
    }
  }
  for (const [entry, names] of Object.entries(allowList.publicOnInternalEntries)) {
    if (declarations[entry] !== 'internal') {
      problems.push(
        `\`publicOnInternalEntries\` lists \`${entry}\`, which is not a declared internal entry.`,
      )
    } else if (isInternalsEntry(entry)) {
      problems.push(
        `\`publicOnInternalEntries\` lists \`${entry}\`: the internals entry and its subpaths allow no exceptions.`,
      )
    } else if (!tagRulesApplyTo(entry)) {
      problems.push(
        `\`publicOnInternalEntries\` lists \`${entry}\`, which no tag rule applies to, so it needs no exceptions.`,
      )
    }
    for (const [name, listed] of Object.entries(names))
      needsReason('publicOnInternalEntries', entry, name, listed)
  }
  for (const [entry, names] of Object.entries(allowList.runtimeDuplicates)) {
    if (!declarations[entry]) {
      problems.push(`\`runtimeDuplicates\` lists \`${entry}\`, which is not a declared entry.`)
    } else if (entry === EMBEDDED_ENTRY) {
      problems.push(
        `\`runtimeDuplicates\` lists \`${entry}\`, which may re-export anything without being listed.`,
      )
    }
    for (const [name, listed] of Object.entries(names))
      needsReason('runtimeDuplicates', entry, name, listed)
  }
  for (const [entry, names] of Object.entries(allowList.duplicates)) {
    if (!declarations[entry]) {
      problems.push(`\`duplicates\` lists \`${entry}\`, which is not a declared entry.`)
    } else if (entry === EMBEDDED_ENTRY) {
      problems.push(
        `\`duplicates\` lists \`${entry}\`, which may re-export anything without being listed.`,
      )
    }
    for (const [name, listed] of Object.entries(names))
      needsReason('duplicates', entry, name, listed)
  }
  return problems
}

/** One export of an entry's built `.d.ts`, as `collectExports` reads it. */
export interface ExportInfo {
  name: string
  /**
   * Every TSDoc tag on the declarations the name resolves to and on the entry's export specifier
   * for it, without the `@`.
   */
  tags: ReadonlySet<string>
  /**
   * The TSDoc tags of each declaration, and of each signature of an overloaded function, which
   * API Extractor and the rules judge one by one: an overload without a tag is untagged even when
   * another overload has one.
   */
  declarationTags: readonly ReadonlySet<string>[]
  /**
   * Every declaration of the name is in `packages/sanity` and outside any `declare module` block,
   * so the rules about tags, deprecations and duplicates apply to it. Read from the nearest
   * `package.json` with a name.
   */
  own: boolean
  /** Every declaration of the name is a `never` tombstone. */
  tombstone: boolean
  /**
   * The text of the `@deprecated` tag on the entry's export specifier for it, else of the first
   * one on its declarations, or `null` when it has none.
   */
  deprecated: string | null
  /**
   * `value` when a declaration is a function, variable, class or enum, else `type`. Read from the
   * `.d.ts`, so a class an entry re-exports with `export {type X}` still reads as `value`; use
   * `readRuntimeExportNames` on the built JavaScript for what is importable at runtime. A
   * tombstone is a `type`.
   */
  kind: 'value' | 'type'
}

function isValueDeclaration(declaration: ExportedDeclarations): boolean {
  return (
    Node.isVariableDeclaration(declaration) ||
    Node.isFunctionDeclaration(declaration) ||
    Node.isClassDeclaration(declaration) ||
    Node.isEnumDeclaration(declaration)
  )
}

/**
 * The nodes that carry a declaration's TSDoc: the statement of a variable, and every signature of
 * a function. An implementation that has overloads is not part of the API, so its own signature
 * is left out.
 */
function jsDocHosts(declaration: ExportedDeclarations): Node[] {
  if (Node.isVariableDeclaration(declaration))
    return [declaration.getVariableStatement() ?? declaration]
  if (Node.isFunctionDeclaration(declaration)) {
    const overloads = declaration.getOverloads()
    return declaration.hasBody() && overloads.length > 0 ? overloads : [declaration, ...overloads]
  }
  return [declaration]
}

function isTombstone(declaration: ExportedDeclarations): boolean {
  return (
    (Node.isTypeAliasDeclaration(declaration) || Node.isVariableDeclaration(declaration)) &&
    declaration.getTypeNode()?.getText() === 'never'
  )
}

function packageNameOf(file: SourceFile, cache: Map<string, string | null>): string | null {
  const fs = file.getProject().getFileSystem()
  const visited: string[] = []
  let dir: string = file.getDirectoryPath()
  let name: string | null = null
  for (;;) {
    const cached = cache.get(dir)
    if (cached !== undefined) {
      name = cached
      break
    }
    visited.push(dir)
    const manifest = `${dir}/package.json`
    if (fs.fileExistsSync(manifest)) {
      const found = JSON.parse(fs.readFileSync(manifest)).name
      if (typeof found === 'string') {
        name = found
        break
      }
    }
    const parent = dir.slice(0, dir.lastIndexOf('/')) || '/'
    if (parent === dir) break
    dir = parent
  }
  for (const each of visited) cache.set(each, name)
  return name
}

/** A declaration inside `declare module 'x' {…}`, which augments `x`. */
function inModuleAugmentation(declaration: Node): boolean {
  return declaration
    .getAncestors()
    .some(
      (ancestor) =>
        Node.isModuleDeclaration(ancestor) && Node.isStringLiteral(ancestor.getNameNode()),
    )
}

/**
 * The TSDoc tags on the specifiers of the entry's own `export {…}` statements, by exported name.
 * TypeScript reads `@deprecated` there for code that imports the name from this entry only, so a
 * public entry can deprecate a name the internals entry exports from the same declaration.
 */
function specifierTags(entry: SourceFile): Map<string, readonly ts.JSDocTag[]> {
  const found = new Map<string, readonly ts.JSDocTag[]>()
  for (const declaration of entry.getExportDeclarations()) {
    for (const specifier of declaration.getNamedExports()) {
      const tags = ts.getJSDocTags(specifier.compilerNode)
      if (tags.length > 0)
        found.set(specifier.getAliasNode()?.getText() ?? specifier.getName(), tags)
    }
  }
  return found
}

/**
 * Every name the entry exports, with the tags of the declarations it resolves to and of the
 * specifier that exports it.
 */
export function collectExports(entry: SourceFile): ExportInfo[] {
  const packageCache = new Map<string, string | null>()
  const onSpecifiers = specifierTags(entry)
  return [...entry.getExportedDeclarations()].map(([name, declarations]) => {
    const tags = new Set<string>()
    const hosts = new Set<Node>()
    let own = true
    let deprecated: string | null = null
    for (const tag of onSpecifiers.get(name) ?? []) {
      tags.add(tag.tagName.text)
      if (deprecated === null && tag.tagName.text === 'deprecated') {
        deprecated = (ts.getTextOfJSDocComment(tag.comment) ?? '').replace(/\s+/g, ' ').trim()
      }
    }
    for (const declaration of declarations) {
      const declaringPackage = packageNameOf(declaration.getSourceFile(), packageCache)
      if (
        (declaringPackage !== null && declaringPackage !== 'sanity') ||
        inModuleAugmentation(declaration)
      ) {
        own = false
      }
      for (const host of jsDocHosts(declaration)) {
        hosts.add(host)
        if (!Node.isJSDocable(host)) continue
        for (const doc of host.getJsDocs()) {
          for (const tag of doc.getTags()) {
            tags.add(tag.getTagName())
            if (deprecated === null && tag.getTagName() === 'deprecated') {
              deprecated = (tag.getCommentText() ?? '').replace(/\s+/g, ' ').trim()
            }
          }
        }
      }
    }
    const tombstone = declarations.length > 0 && declarations.every(isTombstone)
    const declarationTags = [...hosts].map(
      (host) =>
        new Set(
          Node.isJSDocable(host)
            ? host.getJsDocs().flatMap((doc) => doc.getTags().map((tag) => tag.getTagName()))
            : [],
        ),
    )
    return {
      name,
      tags,
      declarationTags,
      own,
      tombstone,
      deprecated,
      kind: !tombstone && declarations.some(isValueDeclaration) ? 'value' : 'type',
    }
  })
}

/**
 * The names an entry's built JavaScript exports at runtime, read from the source text so the
 * studio graph never runs. Follows `export * from './chunk.js'`. An entry that re-exports
 * everything of another package (`export * from "@sanity/types"`) also has `OPAQUE_STAR`, since
 * any name that package exports may be there: see `hasAtRuntime`.
 */
export function readRuntimeExportNames(
  readFile: (file: string) => string | null,
  entryJs: string,
): Set<string> {
  const names = new Set<string>()
  const queue = [entryJs]
  const visited = new Set<string>()
  while (queue.length > 0) {
    const file = queue.pop()!
    if (visited.has(file)) continue
    visited.add(file)
    const source = readFile(file)
    if (source === null) continue
    for (const block of source.matchAll(/export\s*\{([^}]*)\}/g)) {
      for (const spec of block[1]!.split(',')) {
        const [name, alias] = spec
          .trim()
          .split(/\s+as\s+/)
          .map((part) => part.trim())
        const exported = alias ?? name
        if (exported && exported !== 'default') names.add(exported)
      }
    }
    for (const match of source.matchAll(/export\s+(?:async\s+)?function\*?\s+([\w$]+)/g))
      names.add(match[1]!)
    for (const match of source.matchAll(/export\s+(?:const|let|var|class)\s+([\w$]+)/g))
      names.add(match[1]!)
    for (const match of source.matchAll(/export\s*\*\s*from\s*["']([^"']+)["']/g)) {
      const specifier = match[1]!
      if (!specifier.startsWith('.')) {
        names.add(OPAQUE_STAR)
        continue
      }
      const dir = file.slice(0, file.lastIndexOf('/') + 1)
      queue.push(normalizePath(`${dir}${specifier}`))
    }
  }
  return names
}

/**
 * Whether the runtime names have `name`: `true` or `false`, or `undefined` when only an opaque
 * star export of another package could provide it.
 */
export function hasAtRuntime(runtime: ReadonlySet<string>, name: string): boolean | undefined {
  if (runtime.has(name)) return true
  return runtime.has(OPAQUE_STAR) ? undefined : false
}

function normalizePath(file: string): string {
  const parts: string[] = []
  for (const part of file.split('/')) {
    if (part === '..') parts.pop()
    else if (part !== '.') parts.push(part)
  }
  return parts.join('/')
}

/**
 * Reads files of the repository at a git ref, such as the other major's branch (`BRANCH_REFS` in
 * `entries.ts`). Returns `null` for a file the ref does not have, and throws
 * when the ref itself is missing.
 */
export function gitReader(repoRoot: string, ref: string): (repoPath: string) => string | null {
  const git = (...args: string[]) =>
    execFileSync('git', ['-C', repoRoot, ...args], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
  try {
    git('rev-parse', '--verify', '--quiet', `${ref}^{commit}`)
  } catch {
    throw new Error(
      `${ref} is missing. Fetch it first, like \`git fetch --depth=1 origin ${ref.replace(/^origin\//, '')}\`.`,
    )
  }
  let files: Map<string, string> | null = null
  return (repoPath) => {
    files ??= readTar(
      execFileSync('git', ['-C', repoRoot, 'archive', '--format=tar', ref, 'packages'], {
        maxBuffer: 1024 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'pipe'],
      }),
    )
    return files.get(repoPath) ?? null
  }
}

/** The regular files of a tar stream (`git archive --format=tar`), by path. */
function readTar(tar: Buffer): Map<string, string> {
  const files = new Map<string, string>()
  const field = (offset: number, length: number) =>
    tar.toString('utf8', offset, offset + length).replace(/\0.*$/s, '')
  let longPath: string | null = null
  for (let offset = 0; offset + 512 <= tar.length;) {
    const name = field(offset, 100)
    if (!name) break
    const size = Number.parseInt(field(offset + 124, 12).trim() || '0', 8)
    const type = field(offset + 156, 1)
    const prefix = field(offset + 345, 155)
    const body = offset + 512
    if (type === 'x') {
      longPath = /\d+ path=([^\n]*)\n/.exec(tar.toString('utf8', body, body + size))?.[1] ?? null
    } else if (type === '0' || type === '') {
      files.set(
        longPath ?? (prefix ? `${prefix}/${name}` : name),
        tar.toString('utf8', body, body + size),
      )
      longPath = null
    } else if (type !== 'g') {
      longPath = null
    }
    offset = body + Math.ceil(size / 512) * 512
  }
  return files
}

/** Every name of each entry, keyed by entry, from any source: a build, or another branch. */
export type Surface = ReadonlyMap<string, ReadonlySet<string>>

/**
 * Whether a name is a runtime value or only a type. `unknown` when the source reader cannot tell,
 * such as a name re-exported from another package.
 */
export type Kind = 'value' | 'type' | 'unknown'

/** A runtime value outweighs a name of unknown kind, which outweighs a type. */
const KIND_STRENGTH: Record<Kind, number> = {type: 0, unknown: 1, value: 2}

/**
 * Every name of each entry with its kind, keyed by entry. An entry that re-exports everything of
 * a package the reader cannot follow (`export * from 'some-package'`) also has `OPAQUE_STAR`, so
 * a rule never claims a name is missing from it.
 */
export type KindSurface = ReadonlyMap<string, ReadonlyMap<string, Kind>>

/** The names of a `KindSurface`, for the rules that only need names. */
export function namesOf(surface: KindSurface): Surface {
  return new Map(
    [...surface].map(([entry, names]) => [
      entry,
      new Set([...names.keys()].filter((name) => name !== OPAQUE_STAR)),
    ]),
  )
}

/**
 * The export names of a branch's entries, read from their source barrels (the `monorepo`
 * condition of `packages/sanity/package.json#exports`) without building the branch. `read`
 * returns a file of the repository at that branch, or `null` when it does not exist, so a git
 * ref works as well as a working tree. `export *` is followed into the package's own modules and
 * into workspace packages, together with the names that `declare module` blocks in modules the
 * barrel imports for their side effects add to them. `export *` from any other package leaves
 * `OPAQUE_STAR` instead.
 */
export function readSourceSurface(
  read: (repoPath: string) => string | null,
  include: (entry: string) => boolean,
): Surface {
  return namesOf(readSourceKinds(read, include))
}

/**
 * Like `readSourceSurface`, with the kind of each name: `type` when the barrel re-exports it
 * with `type`, otherwise the kind of the declaration it reaches through relative re-exports and
 * imports, and `unknown` when the chain leaves the package.
 */
export function readSourceKinds(
  read: (repoPath: string) => string | null,
  include: (entry: string) => boolean,
): KindSurface {
  const reader = new SourceReader(read)
  return new Map(
    sourceBarrels(read, include).map(([entry, barrel]) => [entry, reader.exportsOf(barrel)]),
  )
}

/**
 * The module that declares each name of an entry, read from the source barrels like
 * `readSourceKinds`: its path in the repository, or `null` when the name comes from outside the
 * workspace.
 */
export function readSourceOrigins(
  read: (repoPath: string) => string | null,
  include: (entry: string) => boolean,
): ReadonlyMap<string, ReadonlyMap<string, string | null>> {
  return new Map(
    [...readSourceDeclarations(read, include)].map(([entry, names]) => [
      entry,
      new Map([...names].map(([name, origin]) => [name, origin?.path ?? null])),
    ]),
  )
}

/** Like `readSourceOrigins`, with the name each declaration has in its module. */
export function readSourceDeclarations(
  read: (repoPath: string) => string | null,
  include: (entry: string) => boolean,
): ReadonlyMap<string, ReadonlyMap<string, Origin | null>> {
  const reader = new SourceReader(read)
  return new Map(
    sourceBarrels(read, include).map(([entry, barrel]) => [
      entry,
      new Map(
        [...reader.exportsOf(barrel).keys()]
          .filter((name) => name !== OPAQUE_STAR)
          .map((name) => [name, reader.originOf(barrel, name)]),
      ),
    ]),
  )
}

/**
 * Every name a module exports, through its re-exports and imports, resolved like the source
 * barrels: `OPAQUE_STAR` stands for `export *` from another package.
 */
export function moduleExports(
  read: (repoPath: string) => string | null,
): (path: string) => ReadonlyMap<string, Kind> {
  const reader = new SourceReader(read)
  return (path) => reader.exportsOf(path)
}

/**
 * The release level of each name an entry exports that `packages/sanity` declares, read from the
 * source barrels like `readSourceKinds`, for comparing the tags of the two majors.
 */
export function readSourceReleaseLevels(
  read: (repoPath: string) => string | null,
  include: (entry: string) => boolean,
): ReleaseLevels {
  const reader = new SourceReader(read)
  return new Map(
    sourceBarrels(read, include).map(([entry, barrel]) => [
      entry,
      new Map(
        [...reader.exportsOf(barrel).keys()].flatMap((name) => {
          const level = name === OPAQUE_STAR ? null : reader.releaseLevelOf(barrel, name)
          return level ? [[name, level] as [string, ReleaseTag]] : []
        }),
      ),
    ]),
  )
}

/** The source barrel of each entry, by its `monorepo` or `source` condition. */
function sourceBarrels(
  read: (repoPath: string) => string | null,
  include: (entry: string) => boolean,
): [entry: string, barrel: string][] {
  const manifestText = read('packages/sanity/package.json')
  if (manifestText === null) throw new Error('packages/sanity/package.json is missing')
  const manifest = JSON.parse(manifestText) as PackageManifest
  return Object.entries(manifest.exports ?? {}).flatMap(([subpath, target]) => {
    const entry = entryName(subpath)
    const source = pathFor(target, ['monorepo', 'source'])
    if (!include(entry) || (!source?.endsWith('.ts') && !source?.endsWith('.tsx'))) return []
    return [[entry, normalizePath(`packages/sanity/${source}`)] as [string, string]]
  })
}

/** The module that declares a name, and the name it has there (`*` for a whole module). */
export interface Origin {
  path: string
  name: string
}

interface ParsedModule {
  /** `export {a as b} from './x'`, `export {a}`, `export * as ns from './x'`. */
  named: {exported: string; original: string; module: string | null; typeOnly: boolean}[]
  /** `export * from './x'`. */
  stars: {module: string; typeOnly: boolean}[]
  /** Declarations in the file, exported or not, with their kind. */
  locals: Map<
    string,
    {
      kind: Kind
      exported: boolean
      declarationTags: ReadonlySet<string>[]
      /** A function signature without a body has been seen, so a body after it is the implementation. */
      overloaded: boolean
    }
  >
  /** Imported bindings by local name. */
  imports: Map<string, {module: string; original: string | null; typeOnly: boolean}>
  /** `import './x'`, for the `declare module` blocks it may hold. */
  sideEffects: string[]
  /** The names `declare module 'x' {…}` blocks add to `x`, by `x`. */
  augmentations: Map<string, Map<string, Kind>>
}

/** The TSDoc tags of a statement, read from the comments the parser attaches to it. */
function jsDocTagNames(node: ts.Node): ReadonlySet<string> {
  const docs = (node as {jsDoc?: readonly ts.JSDoc[]}).jsDoc ?? []
  return new Set(docs.flatMap((doc) => (doc.tags ?? []).map((tag) => tag.tagName.text)))
}

/** The names a statement declares, with their kind. */
function declaredNames(statement: ts.Statement): [string, Kind][] {
  if (
    (ts.isFunctionDeclaration(statement) ||
      ts.isClassDeclaration(statement) ||
      ts.isEnumDeclaration(statement)) &&
    statement.name
  ) {
    return [[statement.name.text, 'value']]
  }
  if (ts.isVariableStatement(statement)) {
    return statement.declarationList.declarations.flatMap((declaration) =>
      ts.isIdentifier(declaration.name) ? [[declaration.name.text, 'value'] as [string, Kind]] : [],
    )
  }
  if (ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement)) {
    return [[statement.name.text, 'type']]
  }
  return []
}

/** Reads modules syntactically, one parse per file, to tell which names they export and of what kind. */
class SourceReader {
  private readonly parsed = new Map<string, ParsedModule | null>()
  private readonly exportsCache = new Map<string, Map<string, Kind>>()

  constructor(private readonly read: (repoPath: string) => string | null) {}

  private parse(path: string): ParsedModule | null {
    if (this.parsed.has(path)) return this.parsed.get(path)!
    const text = this.read(path)
    if (text === null) {
      this.parsed.set(path, null)
      return null
    }
    const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, false)
    const module: ParsedModule = {
      named: [],
      stars: [],
      locals: new Map(),
      imports: new Map(),
      sideEffects: [],
      augmentations: new Map(),
    }
    const hasModifier = (node: ts.Node, kind: ts.SyntaxKind) =>
      ts.canHaveModifiers(node) &&
      (ts.getModifiers(node) ?? []).some((modifier) => modifier.kind === kind)
    const local = (name: string | undefined, kind: Kind, node: ts.Node) => {
      if (!name) return
      const isDefault = hasModifier(node, ts.SyntaxKind.DefaultKeyword)
      // `export default function name` exports `default`, and `name` only inside the module
      if (isDefault)
        module.named.push({exported: 'default', original: name, module: null, typeOnly: false})
      const exported = hasModifier(node, ts.SyntaxKind.ExportKeyword) && !isDefault
      const existing = module.locals.get(name)
      const signature = ts.isFunctionDeclaration(node) && node.body === undefined
      // The implementation of an overloaded function is not part of its API
      const implementation =
        ts.isFunctionDeclaration(node) && node.body !== undefined && existing?.overloaded
      module.locals.set(name, {
        kind: existing?.kind === 'value' ? 'value' : kind,
        exported: exported || Boolean(existing?.exported),
        declarationTags: [
          ...(existing?.declarationTags ?? []),
          ...(implementation ? [] : [jsDocTagNames(node)]),
        ],
        overloaded: signature || Boolean(existing?.overloaded),
      })
    }
    for (const statement of source.statements) {
      if (ts.isExportDeclaration(statement)) {
        const specifier =
          statement.moduleSpecifier && ts.isStringLiteral(statement.moduleSpecifier)
            ? statement.moduleSpecifier.text
            : null
        const clause = statement.exportClause
        if (!clause) {
          if (specifier) module.stars.push({module: specifier, typeOnly: statement.isTypeOnly})
        } else if (ts.isNamespaceExport(clause)) {
          module.named.push({
            exported: clause.name.text,
            original: '*',
            module: specifier,
            typeOnly: statement.isTypeOnly,
          })
        } else {
          for (const element of clause.elements) {
            module.named.push({
              exported: element.name.text,
              original: (element.propertyName ?? element.name).text,
              module: specifier,
              typeOnly: statement.isTypeOnly || element.isTypeOnly,
            })
          }
        }
      } else if (
        ts.isImportDeclaration(statement) &&
        ts.isStringLiteral(statement.moduleSpecifier)
      ) {
        const clause = statement.importClause
        const from = statement.moduleSpecifier.text
        if (!clause) {
          module.sideEffects.push(from)
          continue
        }
        if (clause.name)
          module.imports.set(clause.name.text, {
            module: from,
            original: 'default',
            typeOnly: clause.isTypeOnly,
          })
        const bindings = clause.namedBindings
        if (bindings && ts.isNamedImports(bindings)) {
          for (const element of bindings.elements) {
            module.imports.set(element.name.text, {
              module: from,
              original: (element.propertyName ?? element.name).text,
              typeOnly: clause.isTypeOnly || element.isTypeOnly,
            })
          }
        } else if (bindings && ts.isNamespaceImport(bindings)) {
          module.imports.set(bindings.name.text, {
            module: from,
            original: null,
            typeOnly: clause.isTypeOnly,
          })
        }
      } else if (
        ts.isFunctionDeclaration(statement) ||
        ts.isClassDeclaration(statement) ||
        ts.isEnumDeclaration(statement)
      ) {
        local(statement.name?.text, 'value', statement)
      } else if (ts.isVariableStatement(statement)) {
        for (const declaration of statement.declarationList.declarations) {
          if (ts.isIdentifier(declaration.name)) local(declaration.name.text, 'value', statement)
        }
      } else if (ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement)) {
        local(statement.name.text, 'type', statement)
      } else if (ts.isModuleDeclaration(statement) && ts.isIdentifier(statement.name)) {
        local(statement.name.text, 'value', statement)
      } else if (ts.isModuleDeclaration(statement) && ts.isStringLiteral(statement.name)) {
        const added = module.augmentations.get(statement.name.text) ?? new Map<string, Kind>()
        if (statement.body && ts.isModuleBlock(statement.body)) {
          for (const inner of statement.body.statements) {
            for (const [name, kind] of declaredNames(inner)) added.set(name, kind)
          }
        }
        module.augmentations.set(statement.name.text, added)
      }
    }
    this.parsed.set(path, module)
    return module
  }

  private resolve(from: string, specifier: string): string | null {
    if (!specifier.startsWith('.')) return this.resolvePackage(specifier)
    const base = normalizePath(
      `${from.slice(0, from.lastIndexOf('/') + 1)}${specifier.replace(/\.js$/, '')}`,
    )
    return (
      ['.ts', '.tsx', '/index.ts', '/index.tsx', '']
        .map((suffix) => `${base}${suffix}`)
        .find((candidate) => /\.tsx?$/.test(candidate) && this.read(candidate) !== null) ?? null
    )
  }

  /** A workspace package's entry, through its `monorepo` or `source` condition; `null` otherwise. */
  private resolvePackage(specifier: string): string | null {
    const parts = specifier.split('/')
    const packageName = specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0]!
    const subpath = `.${specifier.slice(packageName.length)}`
    for (const dir of [`packages/${packageName}`, `packages/${packageName.split('/').pop()}`]) {
      const manifest = this.read(`${dir}/package.json`)
      if (manifest === null) continue
      const {name, exports} = JSON.parse(manifest) as PackageManifest & {name?: string}
      if (name !== packageName) continue
      const source = pathFor(exports?.[subpath] ?? null, ['monorepo', 'source'])
      return source ? normalizePath(`${dir}/${source}`) : null
    }
    return null
  }

  /** Every name a module exports, with its kind. */
  exportsOf(path: string, visiting = new Set<string>()): Map<string, Kind> {
    const cached = this.exportsCache.get(path)
    if (cached) return cached
    const module = this.parse(path)
    if (!module) throw new Error(`${path} is missing`)
    const names = new Map<string, Kind>()
    if (visiting.has(path)) return names
    visiting.add(path)
    for (const {exported, original, module: specifier, typeOnly} of module.named) {
      names.set(
        exported,
        typeOnly
          ? 'type'
          : original === '*'
            ? 'value'
            : specifier === null
              ? this.localKind(path, module, original, visiting)
              : this.kindIn(this.resolve(path, specifier), original, visiting),
      )
    }
    const explicit = new Set(names.keys())
    // A name several star exports provide is what the strongest of them makes it, so a runtime
    // `export *` after `export type *` of the same names keeps them values. A named export wins.
    const fromStar = (name: string, kind: Kind) => {
      if (name === 'default' || explicit.has(name)) return
      const existing = names.get(name)
      if (existing === undefined || KIND_STRENGTH[kind] > KIND_STRENGTH[existing]) {
        names.set(name, kind)
      }
    }
    const augmentations = this.augmentationsOf(path)
    for (const {module: specifier, typeOnly} of module.stars) {
      const target = this.resolve(path, specifier)
      if (target) {
        for (const [name, kind] of this.exportsOf(target, visiting)) {
          fromStar(name, typeOnly ? 'type' : kind)
        }
      } else if (specifier.startsWith('.')) {
        throw new Error(`Cannot resolve \`export * from '${specifier}'\` in ${path}`)
      } else {
        fromStar(OPAQUE_STAR, 'unknown')
      }
      for (const [name, kind] of augmentations.get(specifier) ?? []) {
        fromStar(name, typeOnly ? 'type' : kind)
      }
    }
    for (const [name, {kind, exported}] of module.locals) if (exported) names.set(name, kind)
    visiting.delete(path)
    this.exportsCache.set(path, names)
    return names
  }

  /**
   * The names `declare module` blocks add to other modules, in a module and in the modules it
   * imports only for their side effects (`import '../types/definitionExtensions'`). A barrel that
   * re-exports everything of an augmented package exports those names too.
   */
  private augmentationsOf(path: string, seen = new Set<string>()): Map<string, Map<string, Kind>> {
    const found = new Map<string, Map<string, Kind>>()
    const module = seen.has(path) ? null : this.parse(path)
    seen.add(path)
    if (!module) return found
    const merge = (from: ReadonlyMap<string, ReadonlyMap<string, Kind>>) => {
      for (const [specifier, names] of from) {
        found.set(specifier, new Map([...(found.get(specifier) ?? []), ...names]))
      }
    }
    merge(module.augmentations)
    for (const specifier of module.sideEffects) {
      const target = specifier.startsWith('.') ? this.resolve(path, specifier) : null
      if (target) merge(this.augmentationsOf(target, seen))
    }
    return found
  }

  private kindIn(path: string | null, name: string, visiting: Set<string>): Kind {
    if (!path) return 'unknown'
    return this.exportsOf(path, visiting).get(name) ?? 'unknown'
  }

  /**
   * The module that declares a name a module exports, through its re-exports and imports, or
   * `null` when the name comes from outside the workspace.
   */
  originOf(path: string, name: string, depth = 0): Origin | null {
    const module = depth > 32 ? null : this.parse(path)
    if (!module) return null
    const named = module.named.findLast((candidate) => candidate.exported === name)
    if (named) {
      if (named.module === null) return this.localOrigin(path, module, named.original, depth)
      const target = this.resolve(path, named.module)
      if (!target) return null
      return named.original === '*'
        ? {path: target, name: '*'}
        : this.originOf(target, named.original, depth + 1)
    }
    if (module.locals.get(name)?.exported) return {path, name}
    for (const {module: specifier} of module.stars) {
      const target = this.resolve(path, specifier)
      if (target && this.exportsOf(target).has(name)) return this.originOf(target, name, depth + 1)
    }
    return null
  }

  private localOrigin(
    path: string,
    module: ParsedModule,
    name: string,
    depth: number,
  ): Origin | null {
    if (module.locals.has(name)) return {path, name}
    const imported = module.imports.get(name)
    const target = imported ? this.resolve(path, imported.module) : null
    if (!imported || !target) return null
    return imported.original === null
      ? {path: target, name: '*'}
      : this.originOf(target, imported.original, depth + 1)
  }

  /**
   * The release level of the declaration a module exports under a name, when `packages/sanity`
   * declares it, or `null` when another package does or it cannot be found.
   */
  releaseLevelOf(path: string, name: string): ReleaseTag | null {
    const origin = this.originOf(path, name)
    if (!origin?.path.startsWith('packages/sanity/')) return null
    const declared = this.parse(origin.path)?.locals.get(origin.name)
    return declared ? releaseLevel(declared.declarationTags) : null
  }

  /** The kind of a name a module re-exports with `export {name}`: declared there, or imported. */
  private localKind(path: string, module: ParsedModule, name: string, visiting: Set<string>): Kind {
    const declared = module.locals.get(name)
    if (declared) return declared.kind
    const imported = module.imports.get(name)
    if (!imported) return 'unknown'
    if (imported.typeOnly) return 'type'
    if (imported.original === null || imported.original === 'default') return 'value'
    return this.kindIn(this.resolve(path, imported.module), imported.original, visiting)
  }
}

export type Rule =
  | 'untagged'
  | 'internal-on-public'
  | 'public-on-internal'
  | 'tombstone-on-internals'
  | 'runtime-duplicate'
  | 'missing-on-v7'
  | 'missing-on-v6'
  | 'moved-type'
  | 'type-moved-to-internals'
  | 'duplicate'
  | 'not-internal-on-internals'
  | 'contract-missing'
  | 'contract-kind'
  | 'contract-extra'
  | 'outside-folder'
  | 'tag-demoted'

export interface Violation {
  rule: Rule
  entry: string
  name: string
  tags: readonly string[]
  /** For rules about two entries: the other one. For `contract-kind`: the contract's kind. */
  other?: string
  /** For `missing-on-v6`: what v6 lacks. */
  detail?: 'missing' | 'type-only' | 'not-at-runtime'
  /** The name is a type-only export on v7, which the allow list never exempts. */
  typeOnly?: true
}

/**
 * Whether an export is type-only: the built JavaScript does not export it at runtime, or, when
 * only an opaque star export could provide it, its declarations are types.
 */
export function isTypeOnlyExport(runtime: ReadonlySet<string>, {name, kind}: ExportInfo): boolean {
  const atRuntime = hasAtRuntime(runtime, name)
  return atRuntime === undefined ? kind === 'type' : !atRuntime
}

/**
 * Every rule an entry's exports break, before the allow list is applied. `isTypeOnly` says which
 * exports are type-only: v6 applies no tag rule to those, and v7 marks their violations
 * `typeOnly`.
 */
export function findViolations(
  entry: string,
  entryClass: EntryClass,
  exports: readonly ExportInfo[],
  {
    major,
    isTypeOnly,
    v6InternalTypes = new Set(),
  }: {
    major: Major
    isTypeOnly: (info: ExportInfo) => boolean
    /**
     * Type-only names v6 exports from this entry tagged `@internal`. v7 keeps them there with that
     * tag (2 Dec ruling), so they are not `internal-on-public` on v7.
     */
    v6InternalTypes?: ReadonlySet<string>
  } = {
    major: 'v7',
    isTypeOnly: () => false,
  },
): Violation[] {
  const violations: Violation[] = []
  for (const info of exports) {
    const {name, tags, declarationTags, own, tombstone} = info
    if (tombstone && isInternalsEntry(entry)) {
      violations.push({rule: 'tombstone-on-internals', entry, name, tags: [...tags].sort()})
    }
    if (!own || !tagRulesApplyTo(entry)) continue
    const typeOnly = isTypeOnly(info)
    if (typeOnly && major === 'v6') continue
    const base = {
      entry,
      name,
      tags: [...tags].sort(),
      ...(typeOnly ? {typeOnly: true as const} : {}),
    }
    const internal = (declared: ReadonlySet<string>) =>
      declared.has('internal') || declared.size === 0
    if (declarationTags.some((declared) => declared.size === 0)) {
      violations.push({rule: 'untagged', ...base})
    }
    if (
      entryClass === 'public' &&
      declarationTags.some(internal) &&
      !tags.has('deprecated') &&
      !(typeOnly && v6InternalTypes.has(name))
    ) {
      violations.push({rule: 'internal-on-public', ...base})
    }
    if (entryClass === 'internal' && PUBLIC_RELEASE_TAGS.some((tag) => tags.has(tag))) {
      violations.push({rule: 'public-on-internal', ...base})
    }
    if (isInternalsEntry(entry) && !tombstone && !declarationTags.every(internal)) {
      violations.push({rule: 'not-internal-on-internals', ...base})
    }
  }
  return violations
}

/**
 * Names exported from two or more entries, `DUPLICATE_EXEMPT_ENTRIES` aside. Every copy that is
 * not `@deprecated` is reported, with the other entries in `other`. After the allow list, a name
 * passes when at most one of its copies is neither `@deprecated` nor listed under `duplicates`:
 * that one is its home. Tombstones are not exports, so they are not copies, and a name declared
 * outside `packages/sanity` cannot take `@deprecated` here, so it is left out like the tag rules
 * leave it out. Only v6 applies this rule, so a type-only copy, which `isTypeOnly` names, is
 * left out too.
 */
export function findDuplicates(
  exportsByEntry: ReadonlyMap<string, readonly ExportInfo[]>,
  isTypeOnly: (entry: string, info: ExportInfo) => boolean = () => false,
): Violation[] {
  const copies = new Map<string, {entry: string; info: ExportInfo}[]>()
  for (const [entry, exports] of exportsByEntry) {
    if (DUPLICATE_EXEMPT_ENTRIES.has(entry)) continue
    for (const info of exports) {
      if (info.tombstone || !info.own || isTypeOnly(entry, info)) continue
      copies.set(info.name, [...(copies.get(info.name) ?? []), {entry, info}])
    }
  }
  const violations: Violation[] = []
  for (const [name, all] of copies) {
    if (all.length < 2) continue
    const live = all.filter(({info}) => info.deprecated === null)
    if (live.length < 2) continue
    for (const {entry, info} of live) {
      violations.push({
        rule: 'duplicate',
        entry,
        name,
        tags: [...info.tags].sort(),
        other: all
          .filter((copy) => copy.entry !== entry)
          .map((copy) => copy.entry)
          .join(', '),
      })
    }
  }
  return violations
}

/**
 * Runtime exports of the internals entry and its subpaths that another entry also exports at
 * runtime. `DUPLICATE_EXEMPT_ENTRIES` may re-export anything, and `sanity` shares
 * `ROOT_AND_INTERNALS_NAMES` with the internals entry itself.
 */
export function findRuntimeDuplicates(runtime: Surface): Violation[] {
  const violations: Violation[] = []
  for (const [internals, names] of runtime) {
    if (!isInternalsEntry(internals)) continue
    for (const name of names) {
      if (name === OPAQUE_STAR) continue
      for (const [entry, others] of runtime) {
        if (entry === internals || DUPLICATE_EXEMPT_ENTRIES.has(entry) || !others.has(name))
          continue
        if (
          entry === 'sanity' &&
          internals === INTERNALS_ENTRY &&
          ROOT_AND_INTERNALS_NAMES.has(name)
        )
          continue
        violations.push({rule: 'runtime-duplicate', entry, name, tags: [], other: internals})
      }
    }
  }
  return violations
}

/**
 * Names both majors export whose release level is narrower on v7 than on v6: `@public` on v6 and
 * `@internal` on v7, say. A wider level on v7 is a graduation and passes. A name is compared at
 * each entry both majors export it from, so an `@internal` copy on another entry neither hides a
 * narrowed public copy nor reads as a demotion of it. A name the two majors export from no common
 * entry, one that moved, is compared by its widest copy on each. Neither the entries no tag rule
 * applies to nor a comparison between two copies on the internals entry or its subpaths counts:
 * nothing there follows semver.
 */
export function findTagDemotions(v6: ReleaseLevels, v7: ReleaseLevels): Violation[] {
  const narrower = (level: ReleaseTag, than: ReleaseTag) =>
    RELEASE_ORDER.indexOf(level) < RELEASE_ORDER.indexOf(than)
  const byName = (levels: ReleaseLevels) => {
    const names = new Map<string, Map<string, ReleaseTag>>()
    for (const [entry, levelsOfEntry] of levels) {
      if (!tagRulesApplyTo(entry)) continue
      for (const [name, level] of levelsOfEntry) {
        names.set(name, (names.get(name) ?? new Map()).set(entry, level))
      }
    }
    return names
  }
  const widest = (copies: ReadonlyMap<string, ReleaseTag>) =>
    [...copies].reduce((best, copy) => (narrower(best[1], copy[1]) ? copy : best))
  const onV6 = byName(v6)
  const violations: Violation[] = []
  for (const [name, copies] of byName(v7)) {
    const before = onV6.get(name)
    if (!before) continue
    const shared = [...copies].filter(([entry]) => before.has(entry))
    const compared =
      shared.length > 0
        ? shared.map(([entry, level]) => ({entry, level, wasAt: entry, was: before.get(entry)!}))
        : [
            {
              entry: widest(copies)[0],
              level: widest(copies)[1],
              wasAt: widest(before)[0],
              was: widest(before)[1],
            },
          ]
    for (const {entry, level, wasAt, was} of compared) {
      if (isInternalsEntry(entry) && isInternalsEntry(wasAt)) continue
      if (narrower(level, was)) {
        violations.push({rule: 'tag-demoted', entry, name, tags: [level], other: was})
      }
    }
  }
  return violations
}

/**
 * Names an internals subpath with a source folder (`…/structure`, `…/router`, `…/presentation`)
 * exports but that no module under that folder declares.
 */
export function findNamesOutsideFolder(
  origins: ReadonlyMap<string, ReadonlyMap<string, string | null>>,
): Violation[] {
  const violations: Violation[] = []
  for (const [entry, names] of origins) {
    const folder = folderOf(entry)
    if (!folder) continue
    for (const [name, origin] of names) {
      if (origin?.startsWith(folder)) continue
      violations.push({
        rule: 'outside-folder',
        entry,
        name,
        tags: [],
        other: origin ? `\`${origin}\`` : 'another package',
      })
    }
  }
  return violations
}

/** What v6 exports from the internals entry and its subpaths that v7 does not export at the same entry. */
export function findInternalsMissingOnV7(v6: Surface, v7: Surface): Violation[] {
  const violations: Violation[] = []
  for (const [entry, names] of v6) {
    if (!isInternalsEntry(entry)) continue
    const onV7 = v7.get(entry) ?? new Set()
    for (const name of names) {
      if (!onV7.has(name)) violations.push({rule: 'missing-on-v7', entry, name, tags: []})
    }
  }
  return violations
}

/**
 * The shared path: a name that v7 exports from an entry, and v6 exports anywhere, is exported from
 * that same entry on v6, with the same kind, so a plugin can import it from one path on both
 * majors. A v7 runtime value has to be a value on v6 too and, when `v6Runtime` is given, really be
 * there at runtime, unless only an opaque star export could provide it. A name v6 exports nowhere is new on v7 and needs nothing on v6. Tombstones are
 * not exports, so leave them out of `v7`.
 */
export function findSharedPathsMissingOnV6(
  v7: KindSurface,
  v6: KindSurface,
  v6Runtime?: Surface,
): Violation[] {
  const v6Entries = new Map<string, string[]>()
  for (const [entry, names] of v6) {
    for (const name of names.keys()) {
      if (name !== OPAQUE_STAR) v6Entries.set(name, [...(v6Entries.get(name) ?? []), entry])
    }
  }
  const violations: Violation[] = []
  for (const [entry, names] of v7) {
    for (const [name, kind] of names) {
      const on6 = v6Entries.get(name)
      if (!on6 || name === OPAQUE_STAR) continue
      const base = {rule: 'missing-on-v6' as const, entry, name, tags: []}
      const kindOn6 = v6.get(entry)?.get(name)
      if (kindOn6 === undefined) {
        if (v6.get(entry)?.has(OPAQUE_STAR)) continue
        violations.push({...base, other: on6.join(', '), detail: 'missing'})
      } else if (kind === 'value' && kindOn6 === 'type') {
        violations.push({...base, detail: 'type-only'})
      } else if (
        kind === 'value' &&
        v6Runtime &&
        hasAtRuntime(v6Runtime.get(entry) ?? new Set(), name) === false
      ) {
        violations.push({...base, detail: 'not-at-runtime'})
      }
    }
  }
  return violations
}

/**
 * Type-only exports of v7's internals entry and its subpaths that v6 exports from a public entry
 * and v7 no longer does: types moved off a public entry, which v7 never allows. `v7` is every
 * name v7 exports, tombstones left out.
 */
export function findMovedTypes(v7Types: Surface, v6: Surface, v7: Surface): Violation[] {
  const v7Public = new Set<string>()
  for (const [entry, names] of v7) {
    if (classOf(entry) === 'public') for (const name of names) v7Public.add(name)
  }
  const v6Public = new Map<string, string>()
  for (const [entry, names] of v6) {
    if (classOf(entry) !== 'public') continue
    for (const name of names) if (!v6Public.has(name)) v6Public.set(name, entry)
  }
  const violations: Violation[] = []
  for (const [entry, names] of v7Types) {
    if (!isInternalsEntry(entry)) continue
    for (const name of names) {
      const from = v6Public.get(name)
      if (from && !v7Public.has(name)) {
        violations.push({rule: 'moved-type', entry, name, tags: [], other: from, typeOnly: true})
      }
    }
  }
  return violations
}

/**
 * Type-only exports of the internals entry and its subpaths that a public entry has a tombstone
 * for: types moved off a public entry, read from this branch alone. `types` is every type-only
 * export by entry, and `tombstones` every tombstone by entry.
 */
export function findTypesMovedToInternals(types: Surface, tombstones: Surface): Violation[] {
  const tombstonedOn = new Map<string, string[]>()
  for (const [entry, names] of tombstones) {
    if (classOf(entry) !== 'public') continue
    for (const name of names) tombstonedOn.set(name, [...(tombstonedOn.get(name) ?? []), entry])
  }
  const violations: Violation[] = []
  for (const [entry, names] of types) {
    if (!isInternalsEntry(entry)) continue
    for (const name of names) {
      const from = tombstonedOn.get(name)
      if (from) {
        violations.push({
          rule: 'type-moved-to-internals',
          entry,
          name,
          tags: [],
          other: from.join(', '),
          typeOnly: true,
        })
      }
    }
  }
  return violations
}

function allowListed(violation: Violation, allowList: ExportRulesAllowList): boolean {
  const {rule, entry, name} = violation
  if (violation.typeOnly) return false
  switch (rule) {
    case 'internal-on-public':
      return Boolean(allowList.internalOnPublicEntries[entry]?.[name])
    case 'public-on-internal':
      return !isInternalsEntry(entry) && Boolean(allowList.publicOnInternalEntries[entry]?.[name])
    case 'runtime-duplicate':
      return Boolean(allowList.runtimeDuplicates[entry]?.[name])
    case 'duplicate':
      return Boolean(allowList.duplicates[entry]?.[name])
    case 'moved-type':
    case 'type-moved-to-internals':
    case 'untagged':
    case 'tombstone-on-internals':
    case 'missing-on-v7':
    case 'missing-on-v6':
    case 'not-internal-on-internals':
    case 'contract-missing':
    case 'contract-kind':
    case 'contract-extra':
    case 'outside-folder':
    case 'tag-demoted':
      return false
    default: {
      const unknown: never = rule
      throw new Error(`Unknown rule ${unknown}`)
    }
  }
}

/**
 * The violations the allow list does not cover. A duplicated name passes when, after the allow
 * list, one copy is left: its home.
 */
export function unallowedViolations(
  violations: readonly Violation[],
  allowList: ExportRulesAllowList,
): Violation[] {
  const left = violations.filter((violation) => !allowListed(violation, allowList))
  const duplicateCopies = new Map<string, number>()
  for (const {rule, name} of left) {
    if (rule === 'duplicate') duplicateCopies.set(name, (duplicateCopies.get(name) ?? 0) + 1)
  }
  return left.filter(({rule, name}) => rule !== 'duplicate' || (duplicateCopies.get(name) ?? 0) > 1)
}

const LIST_FOR_RULE: Partial<Record<Rule, keyof ExportRulesAllowList>> = {
  'internal-on-public': 'internalOnPublicEntries',
  'public-on-internal': 'publicOnInternalEntries',
  'runtime-duplicate': 'runtimeDuplicates',
  'duplicate': 'duplicates',
}

/**
 * Allow-listed names whose violation is a type-only export on v7, which the allow list cannot
 * exempt: the entry has to stop breaking the rule instead.
 */
export function typeOnlyAllowListNames(
  violations: readonly Violation[],
  allowList: ExportRulesAllowList,
): string[] {
  const found = new Set<string>()
  for (const {rule, entry, name, typeOnly} of violations) {
    const list = LIST_FOR_RULE[rule]
    if (!typeOnly || !list || !allowList[list][entry]?.[name]) continue
    found.add(
      `\`${entry}\`: \`${name}\` is in \`${list}\`, and it is a type-only export, which the allow list cannot exempt on v7. ` +
        `Remove it from ${ALLOW_LIST_PATH} and fix the export: change its release tag (\`@internal\` to \`@hidden @alpha\`), or remove it.`,
    )
  }
  return [...found]
}

/**
 * Allow-listed names of the entry that no longer break the rule they are listed for. Only the
 * rules passed in are checked, so a branch that does not apply a rule leaves its list alone.
 */
export function staleAllowListNames(
  entry: string,
  violations: readonly Violation[],
  allowList: ExportRulesAllowList,
  rules: readonly Rule[] = ['internal-on-public', 'public-on-internal'],
): string[] {
  const stale: string[] = []
  for (const rule of rules) {
    const list = LIST_FOR_RULE[rule]
    if (!list) continue
    const current = new Set(
      violations.filter((v) => v.rule === rule && v.entry === entry).map((v) => v.name),
    )
    for (const name of Object.keys(allowList[list][entry] ?? {})) {
      if (!current.has(name)) {
        stale.push(
          `\`${entry}\`: \`${name}\` is in \`${list}\` but no longer breaks the rule it is listed for. Remove it from ${ALLOW_LIST_PATH}.`,
        )
      }
    }
  }
  return stale
}

export function formatViolation({
  rule,
  entry,
  name,
  tags,
  other,
  detail,
  typeOnly,
}: Violation): string {
  const tagged = tags.length ? `tagged ${tags.map((tag) => `@${tag}`).join(' ')}` : 'not tagged'
  switch (rule) {
    case 'untagged':
      return `\`${entry}\` exports \`${name}\`, which has a declaration or an overload with no TSDoc tag. A declaration without one counts as @internal: tag it @internal.`
    case 'internal-on-public':
      return typeOnly
        ? `\`${entry}\` exports the type \`${name}\`, ${tagged}. A public entry exports nothing @internal unless it is @deprecated, ` +
            `and on v7 the allow list exempts no type-only export, which stays where it is: tag it \`@hidden @alpha\` (or wider), or remove it.`
        : `\`${entry}\` exports \`${name}\`, ${tagged}. A public entry exports nothing @internal unless it is @deprecated: ` +
            `move it to an internal entry, or allow-list it in ${ALLOW_LIST_PATH} with a reason and the ticket that decides its release tag.`
    case 'public-on-internal':
      return isInternalsEntry(entry)
        ? `\`${entry}\` exports \`${name}\`, ${tagged}. The internals entry and its subpaths export only @internal names, with no exceptions.`
        : typeOnly
          ? `\`${entry}\` exports the type \`${name}\`, ${tagged}. An internal entry exports no @public, @beta or @alpha names, and on v7 the allow list exempts no type-only export: tag it @internal, or stop exporting it from \`${entry}\`.`
          : `\`${entry}\` exports \`${name}\`, ${tagged}. An internal entry exports no @public, @beta or @alpha names unless ${ALLOW_LIST_PATH} lists them with a reason.`
    case 'not-internal-on-internals':
      return `\`${entry}\` exports \`${name}\`, ${tagged}. Everything the internals entry and its subpaths export is tagged @internal, with no exceptions.`
    case 'tag-demoted':
      return (
        `\`${name}\` is @${other} on v6 and @${tags[0]} on v7 (\`${entry}\`). v7 may graduate an export to a wider ` +
        `release tag, never narrow one: tag it at least @${other} on v7, or keep v6's tag.`
      )
    case 'outside-folder':
      return (
        `\`${entry}\` exports \`${name}\`, which ${other} declares. \`${entry}\` exports only what ` +
        `\`${folderOf(entry)}\` declares: export it from the internals path of the folder that declares it.`
      )
    case 'contract-missing':
      return `The internals contract has \`${name}\` at \`${entry}\`, which this branch does not export there. The shared internals are frozen at the v6 release: export it from \`${entry}\`.`
    case 'contract-kind':
      return other === 'value'
        ? `The internals contract has \`${name}\` at \`${entry}\` as a runtime value, which this branch exports there only as a type. Export the value.`
        : `The internals contract has \`${name}\` at \`${entry}\` as a type, which this branch exports there as a runtime value. Keep it a type.`
    case 'contract-extra':
      return `\`${entry}\` exports \`${name}\`, which the internals contract does not have. v6's internals entries export exactly the contract: remove it.`
    case 'tombstone-on-internals':
      return `\`${entry}\` exports a tombstone for \`${name}\`. A name moved or removed within the internals entry and its subpaths gets no tombstone: remove it.`
    case 'runtime-duplicate':
      return (
        `\`${entry}\` exports \`${name}\` at runtime, and so does \`${other}\`. A runtime export of the internals entry ` +
        `has no runtime duplicate outside \`${EMBEDDED_ENTRY}\`: drop the re-export from \`${entry}\` ` +
        `(a type-only re-export or a tombstone is fine), or list it under \`runtimeDuplicates\` in ${ALLOW_LIST_PATH} with a reason.`
      )
    case 'missing-on-v7':
      return `v6 exports \`${name}\` from \`${entry}\`, and v7 does not. v7's internals are a superset of v6's: export it from \`${entry}\` on v7.`
    case 'missing-on-v6':
      return detail === 'type-only'
        ? `v7 exports \`${name}\` from \`${entry}\` as a runtime value, and v6 exports it there only as a type. Export the value from \`${entry}\` on v6.`
        : detail === 'not-at-runtime'
          ? `v7 exports \`${name}\` from \`${entry}\` as a runtime value, and v6's built \`${entry}\` does not export it at runtime.`
          : `v7 exports \`${name}\` from \`${entry}\`, and v6 exports it from ${other} but not from \`${entry}\`. A name both majors export is at the same path on both: export it from \`${entry}\` on v6 as well.`
    case 'duplicate':
      return (
        `\`${entry}\` exports \`${name}\`, and so do ${other}. A name has one home: every other copy is @deprecated, ` +
        `or listed under \`duplicates\` in ${ALLOW_LIST_PATH} with the reason it stays.`
      )
    case 'moved-type':
      return (
        `\`${entry}\` exports the type \`${name}\`, which v6 exports from the public entry \`${other}\`. ` +
        `A type-only export never moves to the internals entries: export it from \`${other}\` again, ` +
        `tagged \`@hidden @alpha\` when it was @internal, or remove it.`
      )
    case 'type-moved-to-internals':
      return (
        `\`${entry}\` exports the type \`${name}\`, and ${other} has a tombstone for it. ` +
        `A type-only export never moves to the internals entries: export it from ${other} again in place of the tombstone, ` +
        `tagged \`@hidden @alpha\` when it was @internal, or remove it from \`${entry}\` and keep the tombstone.`
      )
    default: {
      const unknown: never = rule
      throw new Error(`Unknown rule ${unknown}`)
    }
  }
}
