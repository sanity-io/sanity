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
 * - Every export has at least one TSDoc tag. A declaration without any counts as `@internal` in
 *   every other rule, and the fix is tagging it `@internal`.
 * - A public entry exports nothing tagged `@internal`, unless it is also `@deprecated` or it is
 *   allow-listed with a reason and the Linear ticket that decides its release tag. `@hidden` is
 *   not `@internal`.
 * - An internal entry exports nothing tagged `@public`, `@beta` or `@alpha`. The internals entry
 *   and its subpaths allow no exceptions; the other internal entries accept allow-listed names
 *   with a reason.
 * - Every name the internals entry and its subpaths export from `packages/sanity/src` is tagged
 *   `@internal`, with no exceptions.
 * - A name moved or removed within the internals entry and its subpaths never gets a tombstone, so
 *   those entries export no tombstones at all.
 * - Rules on duplicate exports never apply to `sanity/_unstable-embedded`.
 *
 * Rules that compare the two majors, reading the other major's branch through git rather than npm.
 * They depend on both branches, so pull requests only report them and the release check enforces
 * them:
 *
 * - Everything the internals entry and its subpaths export on v6 exists at the same entry on v7.
 *   v7 may export more.
 * - A name v7 exports from any entry, and v6 exports anywhere, is on v6 at that same entry, with
 *   the same kind, and a value is there at runtime. A name v6 exports nowhere is new on v7.
 * - A type-only export of v7's internals entry or its subpaths that v6 exports from a public
 *   entry is allow-listed with the evidence that nothing outside sanity-io/sanity and
 *   sanity-io/plugins uses it.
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
   * Type-only exports of the internals entry or its subpaths that v6 exports from a public entry,
   * keyed by the internals entry, with the evidence that nothing outside sanity-io/sanity and
   * sanity-io/plugins uses them. Only v7 reads this list.
   */
  movedTypes: Readonly<Record<string, Readonly<Record<string, {readonly evidence: string}>>>>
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
const PUBLIC_RELEASE_TAGS = ['public', 'beta', 'alpha']
const TICKET = /^[A-Z]+-\d+$/

/**
 * Stands in a set of names for everything another package exports, when an entry re-exports all
 * of a package the reader cannot follow, so no rule claims a name is missing there.
 */
export const OPAQUE_STAR = '*'

/** Entries that ship a stylesheet or the manifest rather than a module, which no rule is about. */
const SKIPPED_ENTRIES = ['sanity/bundle.css', 'sanity/package.json']

const ALLOW_LIST_PATH = 'packages/@repo/test-dts-exports/export-rules/allowList.ts'
const ENTRIES_PATH = 'packages/@repo/test-dts-exports/export-rules/entries.ts'

/** The internals entry and its subpaths, where no public export is ever allowed. */
export function isInternalsEntry(entry: string): boolean {
  return entry === INTERNALS_ENTRY || entry.startsWith(`${INTERNALS_ENTRY}/`)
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
  for (const [entry, names] of Object.entries(allowList.movedTypes)) {
    if (!isInternalsEntry(entry) || !declarations[entry]) {
      problems.push(
        `\`movedTypes\` lists \`${entry}\`, which is not the internals entry or one of its subpaths.`,
      )
    }
    for (const [name, {evidence}] of Object.entries(names)) {
      needsText(
        'movedTypes',
        entry,
        name,
        evidence,
        'the evidence that nothing outside sanity-io/sanity and sanity-io/plugins uses it',
      )
    }
  }
  return problems
}

/** One export of an entry's built `.d.ts`, as `collectExports` reads it. */
export interface ExportInfo {
  name: string
  /** Every TSDoc tag on the declarations the name resolves to, without the `@`. */
  tags: ReadonlySet<string>
  /**
   * Every declaration of the name is in `packages/sanity` and outside any `declare module` block,
   * so the rules about tags, deprecations and duplicates apply to it. Read from the nearest
   * `package.json` with a name.
   */
  own: boolean
  /** Every declaration of the name is a `never` tombstone. */
  tombstone: boolean
  /** The text of the first `@deprecated` tag on its declarations, or `null` when it has none. */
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

function jsDocHosts(declaration: ExportedDeclarations): Node[] {
  if (Node.isVariableDeclaration(declaration))
    return [declaration.getVariableStatement() ?? declaration]
  if (Node.isFunctionDeclaration(declaration)) return [declaration, ...declaration.getOverloads()]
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

/** Every name the entry exports, with the tags of the declarations it resolves to. */
export function collectExports(entry: SourceFile): ExportInfo[] {
  const packageCache = new Map<string, string | null>()
  return [...entry.getExportedDeclarations()].map(([name, declarations]) => {
    const tags = new Set<string>()
    let own = true
    let deprecated: string | null = null
    for (const declaration of declarations) {
      const declaringPackage = packageNameOf(declaration.getSourceFile(), packageCache)
      if (
        (declaringPackage !== null && declaringPackage !== 'sanity') ||
        inModuleAugmentation(declaration)
      ) {
        own = false
      }
      for (const host of jsDocHosts(declaration)) {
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
    return {
      name,
      tags,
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
  const manifestText = read('packages/sanity/package.json')
  if (manifestText === null) throw new Error('packages/sanity/package.json is missing')
  const manifest = JSON.parse(manifestText) as PackageManifest
  const reader = new SourceReader(read)
  const surface = new Map<string, Map<string, Kind>>()
  for (const [subpath, target] of Object.entries(manifest.exports ?? {})) {
    const entry = entryName(subpath)
    if (!include(entry)) continue
    const source = pathFor(target, ['monorepo', 'source'])
    if (!source?.endsWith('.ts') && !source?.endsWith('.tsx')) continue
    surface.set(entry, reader.exportsOf(normalizePath(`packages/sanity/${source}`)))
  }
  return surface
}

interface ParsedModule {
  /** `export {a as b} from './x'`, `export {a}`, `export * as ns from './x'`. */
  named: {exported: string; original: string; module: string | null; typeOnly: boolean}[]
  /** `export * from './x'`. */
  stars: {module: string; typeOnly: boolean}[]
  /** Declarations in the file, exported or not, with their kind. */
  locals: Map<string, {kind: Kind; exported: boolean}>
  /** Imported bindings by local name. */
  imports: Map<string, {module: string; original: string | null; typeOnly: boolean}>
  /** `import './x'`, for the `declare module` blocks it may hold. */
  sideEffects: string[]
  /** The names `declare module 'x' {…}` blocks add to `x`, by `x`. */
  augmentations: Map<string, Map<string, Kind>>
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
      if (existing?.kind === 'value' && kind === 'type') return
      module.locals.set(name, {kind, exported: exported || Boolean(existing?.exported)})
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
    const augmentations = this.augmentationsOf(path)
    for (const {module: specifier, typeOnly} of module.stars) {
      const target = this.resolve(path, specifier)
      if (target) {
        for (const [name, kind] of this.exportsOf(target, visiting)) {
          if (name !== 'default' && !names.has(name)) names.set(name, typeOnly ? 'type' : kind)
        }
      } else if (specifier.startsWith('.')) {
        throw new Error(`Cannot resolve \`export * from '${specifier}'\` in ${path}`)
      } else {
        names.set(OPAQUE_STAR, 'unknown')
      }
      for (const [name, kind] of augmentations.get(specifier) ?? []) {
        if (!names.has(name)) names.set(name, typeOnly ? 'type' : kind)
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
  | 'duplicate'
  | 'not-internal-on-internals'

export interface Violation {
  rule: Rule
  entry: string
  name: string
  tags: readonly string[]
  /** For rules about two entries: the other one. */
  other?: string
  /** For `missing-on-v6`: what v6 lacks. */
  detail?: 'missing' | 'type-only' | 'not-at-runtime'
}

/** Every rule an entry's exports break, before the allow list is applied. */
export function findViolations(
  entry: string,
  entryClass: EntryClass,
  exports: readonly ExportInfo[],
): Violation[] {
  const violations: Violation[] = []
  for (const {name, tags, own, tombstone} of exports) {
    if (tombstone && isInternalsEntry(entry)) {
      violations.push({rule: 'tombstone-on-internals', entry, name, tags: [...tags].sort()})
    }
    if (!own) continue
    const base = {entry, name, tags: [...tags].sort()}
    const internal = tags.has('internal') || tags.size === 0
    if (tags.size === 0) violations.push({rule: 'untagged', ...base})
    if (entryClass === 'public' && internal && !tags.has('deprecated')) {
      violations.push({rule: 'internal-on-public', ...base})
    }
    if (entryClass === 'internal' && PUBLIC_RELEASE_TAGS.some((tag) => tags.has(tag))) {
      violations.push({rule: 'public-on-internal', ...base})
    }
    if (isInternalsEntry(entry) && !tombstone && !internal) {
      violations.push({rule: 'not-internal-on-internals', ...base})
    }
  }
  return violations
}

/**
 * Names exported from two or more entries, `sanity/_unstable-embedded` aside. Every copy that is
 * not `@deprecated` is reported, with the other entries in `other`. After the allow list, a name
 * passes when at most one of its copies is neither `@deprecated` nor listed under `duplicates`:
 * that one is its home. Tombstones are not exports, so they are not copies, and a name declared
 * outside `packages/sanity` cannot take `@deprecated` here, so it is left out like the tag rules
 * leave it out.
 */
export function findDuplicates(
  exportsByEntry: ReadonlyMap<string, readonly ExportInfo[]>,
): Violation[] {
  const copies = new Map<string, {entry: string; info: ExportInfo}[]>()
  for (const [entry, exports] of exportsByEntry) {
    if (entry === EMBEDDED_ENTRY) continue
    for (const info of exports) {
      if (info.tombstone || !info.own) continue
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
 * runtime. `sanity/_unstable-embedded` may re-export anything.
 */
export function findRuntimeDuplicates(runtime: Surface): Violation[] {
  const violations: Violation[] = []
  for (const [internals, names] of runtime) {
    if (!isInternalsEntry(internals)) continue
    for (const name of names) {
      if (name === OPAQUE_STAR) continue
      for (const [entry, others] of runtime) {
        if (entry === internals || entry === EMBEDDED_ENTRY || !others.has(name)) continue
        violations.push({rule: 'runtime-duplicate', entry, name, tags: [], other: internals})
      }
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
 * and v7 no longer does: types moved off a public entry, which need proof that nothing outside
 * Sanity uses them. `v7` is every name v7 exports, tombstones left out.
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
        violations.push({rule: 'moved-type', entry, name, tags: [], other: from})
      }
    }
  }
  return violations
}

function allowListed(violation: Violation, allowList: ExportRulesAllowList): boolean {
  const {rule, entry, name} = violation
  switch (rule) {
    case 'internal-on-public':
      return Boolean(allowList.internalOnPublicEntries[entry]?.[name])
    case 'public-on-internal':
      return !isInternalsEntry(entry) && Boolean(allowList.publicOnInternalEntries[entry]?.[name])
    case 'runtime-duplicate':
      return Boolean(allowList.runtimeDuplicates[entry]?.[name])
    case 'moved-type':
      return Boolean(allowList.movedTypes[entry]?.[name])
    case 'duplicate':
      return Boolean(allowList.duplicates[entry]?.[name])
    case 'untagged':
    case 'tombstone-on-internals':
    case 'missing-on-v7':
    case 'missing-on-v6':
    case 'not-internal-on-internals':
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
  'moved-type': 'movedTypes',
  'duplicate': 'duplicates',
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

export function formatViolation({rule, entry, name, tags, other, detail}: Violation): string {
  const tagged = tags.length ? `tagged ${tags.map((tag) => `@${tag}`).join(' ')}` : 'not tagged'
  switch (rule) {
    case 'untagged':
      return `\`${entry}\` exports \`${name}\`, which has no TSDoc tag. A declaration without one counts as @internal: tag it @internal.`
    case 'internal-on-public':
      return (
        `\`${entry}\` exports \`${name}\`, ${tagged}. A public entry exports nothing @internal unless it is @deprecated: ` +
        `move it to an internal entry, or allow-list it in ${ALLOW_LIST_PATH} with a reason and the ticket that decides its release tag.`
      )
    case 'public-on-internal':
      return isInternalsEntry(entry)
        ? `\`${entry}\` exports \`${name}\`, ${tagged}. The internals entry and its subpaths export only @internal names, with no exceptions.`
        : `\`${entry}\` exports \`${name}\`, ${tagged}. An internal entry exports no @public, @beta or @alpha names unless ${ALLOW_LIST_PATH} lists them with a reason.`
    case 'not-internal-on-internals':
      return `\`${entry}\` exports \`${name}\`, ${tagged}. Everything the internals entry and its subpaths export is tagged @internal, with no exceptions.`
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
        `A type moves to the internals entry only once nothing outside sanity-io/sanity and sanity-io/plugins uses it: ` +
        `search GitHub and the third-party plugins on npm, and list it under \`movedTypes\` in ${ALLOW_LIST_PATH} with what you found.`
      )
    default: {
      const unknown: never = rule
      throw new Error(`Unknown rule ${unknown}`)
    }
  }
}
