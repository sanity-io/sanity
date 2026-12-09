/**
 * The export rules only v6 applies, on top of the shared `engine.ts`. v7 is read through git (the
 * other major's ref in `entries.ts`), never from npm.
 *
 * - Removing an export from a public entry is a breaking change: v6 only adds exports.
 * - Every export of a public entry that v7 removes is `@deprecated`, and every export v7 moves to
 *   another entry is `@deprecated` with a text that names the entry to import it from instead. A
 *   homonym another v7 entry exports is not a move (`movedTo`).
 * - An export that a public entry shares with the internals entry or one of its subpaths is
 *   `@deprecated` on the public entry, saying where the next major has it.
 * - A name exported from both a public entry and an internals path is one implementation: the
 *   same runtime value (one binding in the built JavaScript) and, for a deprecated alias, a type
 *   that resolves to the declaration the internals path exports.
 *
 * Like the shared tag rules, the deprecation rules apply only to names that `packages/sanity/src`
 * declares.
 */
import {Node, type SourceFile} from 'ts-morph'

import {classOf, type ExportInfo, isInternalsEntry, OPAQUE_STAR, type Surface} from './engine'

export type V6Rule =
  | 'removed-from-public-entry'
  | 'missing-deprecation'
  | 'different-implementation'

export interface V6Violation {
  rule: V6Rule
  entry: string
  name: string
  /** What is wrong, in a sentence that completes "`entry` exports `name`, …". */
  detail: string
}

const TOMBSTONE_BLOCK = /\/\/ <tombstones>[\s\S]*?\/\/ <\/tombstones>/g

/**
 * v7 keeps its type-only tombstones inline in the source barrels, between
 * `// <tombstones>` and `// </tombstones>`. They stand for names v7 no longer exports, so the
 * surface of what v7 exports reads the barrels without them.
 */
export function withoutTombstoneBlocks(
  read: (repoPath: string) => string | null,
): (repoPath: string) => string | null {
  return (repoPath) => read(repoPath)?.replace(TOMBSTONE_BLOCK, '') ?? null
}

/**
 * Every export of a public entry on the base branch that this branch no longer exports, counting
 * only names `published.surface` exports from that entry: a name no release has shipped yet may
 * go.
 */
export function findRemovedPublicExports(
  base: Surface,
  current: Surface,
  published: {version: string; surface: Surface},
): V6Violation[] {
  const violations: V6Violation[] = []
  for (const [entry, names] of base) {
    if (classOf(entry) !== 'public') continue
    const now = current.get(entry)
    for (const name of names) {
      if (now?.has(name) || !published.surface.get(entry)?.has(name)) continue
      violations.push({
        rule: 'removed-from-public-entry',
        entry,
        name,
        detail: `as published \`sanity@${published.version}\` does, and ${
          now ? 'this branch no longer does' : 'this branch removes the whole entry'
        }`,
      })
    }
  }
  return violations
}

export function namesEntry(text: string, entry: string): boolean {
  const escaped = entry.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(^|[^\\w/-])${escaped}($|[^\\w/-])`).test(text)
}

/** The module that declares each name of each entry, as `readSourceOrigins` reads it. */
export type Origins = ReadonlyMap<string, ReadonlyMap<string, string | null>>

/** v7's tombstone manifest: the message of each name an entry removed or moved, by entry. */
export type TombstoneMessages = ReadonlyMap<string, ReadonlyMap<string, string>>

const TOMBSTONE_MANIFEST = 'packages/sanity/src/_exports/tombstones/manifest.json'

/** The tombstone manifest of a v7 checkout, or an empty map when it has none. */
export function readTombstoneMessages(
  read: (repoPath: string) => string | null,
): TombstoneMessages {
  const text = read(TOMBSTONE_MANIFEST)
  if (text === null) return new Map()
  const {tombstones} = JSON.parse(text) as {
    tombstones: Record<string, {name: string; message: string}[]>
  }
  return new Map(
    Object.entries(tombstones).map(([subpath, names]) => [
      subpath === '.' ? 'sanity' : `sanity/${subpath.replace(/^\.\//, '')}`,
      new Map(names.map(({name, message}) => [name, message])),
    ]),
  )
}

/** What tells a moved name from a homonym: where each major declares it, and v7's manifest. */
export interface MoveEvidence {
  v6Origins: Origins
  v7Origins: Origins
  messages: TombstoneMessages
  /**
   * Whether v7 has to keep an export on that entry although it does not export it yet: a
   * type-only export v7 restores (`typeOnly.ts`), which takes no deprecation.
   */
  keptOnV7?: (entry: string, info: ExportInfo) => boolean
}

/**
 * Entries that are never where a public export moved to: they are internal, the tag rules do not
 * apply to them, and no tombstone or deprecation may send users there.
 */
const NOT_MOVE_TARGETS: ReadonlySet<string> = new Set([
  'sanity/_singletons',
  'sanity/_unstable-embedded',
])

/**
 * The other entries v7 exports a public entry's name from, as the entries it moved to. With
 * `evidence`, an entry counts when v7 declares the name in the same module there, or when v7's
 * manifest says the name moved to it (a lazy wrapper, or a duplicate declaration v7 merged). A
 * homonym does not count: a name the manifest says v7 removed, or one it says nothing about and
 * v7 declares in another module, is removed even though another entry exports the name. A name
 * v7 exports only from `NOT_MOVE_TARGETS` is removed too.
 */
export function movedTo(
  entry: string,
  name: string,
  v7: Surface,
  evidence?: MoveEvidence,
): string[] {
  const candidates = [...v7]
    .filter(([other, names]) => other !== entry && !NOT_MOVE_TARGETS.has(other) && names.has(name))
    .map(([other]) => other)
  if (!evidence) return candidates
  const origin = evidence.v6Origins.get(entry)?.get(name)
  const message = evidence.messages.get(entry)?.get(name)
  const manifestTarget = message && /^Moved to `([^`]+)`/.exec(message)?.[1]
  return candidates.filter(
    (other) =>
      (origin && evidence.v7Origins.get(other)?.get(name) === origin) || other === manifestTarget,
  )
}

/**
 * Public-entry exports that v7 removes or moves without a `@deprecated` tag that says so, and
 * exports shared with an internals path that are not `@deprecated` on the public entry. With
 * `evidence`, a homonym another v7 entry exports does not count as a move (`movedTo`), and an
 * export v7 has to keep (`keptOnV7`) needs no deprecation.
 */
export function findMissingDeprecations(
  v6: ReadonlyMap<string, readonly ExportInfo[]>,
  v7: Surface,
  evidence?: MoveEvidence,
): V6Violation[] {
  const onInternals = new Set<string>()
  for (const [entry, exports] of v6) {
    if (isInternalsEntry(entry)) for (const {name} of exports) onInternals.add(name)
  }
  const violations: V6Violation[] = []
  for (const [entry, exports] of v6) {
    if (classOf(entry) !== 'public') continue
    for (const info of exports) {
      const {name, own, tombstone, deprecated} = info
      if (tombstone || !own) continue
      const report = (detail: string) =>
        violations.push({rule: 'missing-deprecation', entry, name, detail})
      if (v7.get(entry)?.has(name)) {
        if (onInternals.has(name) && deprecated === null) {
          report(
            'which the internals entry also exports. Deprecate this copy and say where the next major has it.',
          )
        }
        continue
      }
      if (evidence?.keptOnV7?.(entry, info)) continue
      const targets = movedTo(entry, name, v7, evidence)
      if (targets.length === 0) {
        if (deprecated === null) {
          report('which v7 no longer exports. Deprecate it and say that v7 removes it.')
        }
      } else if (deprecated === null) {
        report(
          `which v7 exports from ${targets.map((to) => `\`${to}\``).join(' and ')} instead. Deprecate it and name that entry.`,
        )
      } else if (!targets.some((to) => namesEntry(deprecated, to))) {
        report(
          `whose @deprecated text does not name ${targets.map((to) => `\`${to}\``).join(' or ')}, where v7 exports it.`,
        )
      }
    }
  }
  return violations
}

/**
 * The declarations an export stands for. A deprecated alias, `declare const X: typeof Y` or
 * `type X<T> = Y<T>` with the alias's own type parameters passed through, stands for `Y`'s.
 */
export function implementationsOf(declarations: readonly Node[], depth = 0): Node[] {
  if (depth > 8) return [...declarations]
  return declarations.flatMap((declaration) => {
    const target = aliasTarget(declaration)
    return target ? implementationsOf(target, depth + 1) : [declaration]
  })
}

function aliasTarget(declaration: Node): Node[] | undefined {
  if (Node.isVariableDeclaration(declaration)) {
    const typeNode = declaration.getTypeNode()
    if (!typeNode || !Node.isTypeQuery(typeNode)) return undefined
    return declarationsOfSymbol(typeNode.getExprName().getSymbol())
  }
  if (Node.isTypeAliasDeclaration(declaration)) {
    const typeNode = declaration.getTypeNode()
    if (!typeNode || !Node.isTypeReference(typeNode)) return undefined
    const parameters = declaration.getTypeParameters().map((parameter) => parameter.getName())
    const args = typeNode.getTypeArguments().map((arg) => arg.getText())
    if (parameters.length !== args.length || parameters.some((p, i) => p !== args[i])) {
      return undefined
    }
    return declarationsOfSymbol(typeNode.getTypeName().getSymbol())
  }
  return undefined
}

function declarationsOfSymbol(symbol: ReturnType<Node['getSymbol']>): Node[] | undefined {
  if (!symbol) return undefined
  const target = symbol.isAlias() ? symbol.getAliasedSymbol() : symbol
  const declarations = target?.getDeclarations() ?? []
  return declarations.length > 0 ? declarations : undefined
}

/**
 * Type-only names a public entry shares with an internals path whose `.d.ts` declarations stand
 * for different implementations. Runtime values are left to `findDifferentRuntimeImplementations`
 * (a re-declared `declare const X: symbol` is still the same value), and names declared outside
 * `packages/sanity` are left out, like the tag rules leave them out.
 */
export function findDifferentTypeImplementations(
  entries: ReadonlyMap<
    string,
    {readonly file: SourceFile; readonly exports: readonly ExportInfo[]}
  >,
): V6Violation[] {
  const internals = [...entries].filter(([entry]) => isInternalsEntry(entry))
  const violations: V6Violation[] = []
  for (const [entry, {file, exports}] of entries) {
    if (classOf(entry) !== 'public') continue
    const exported = file.getExportedDeclarations()
    for (const info of exports) {
      if (info.kind !== 'type' || info.tombstone || !info.own) continue
      for (const [internalsEntry, internalsModule] of internals) {
        const there = internalsModule.exports.find(({name}) => name === info.name)
        if (!there?.own) continue
        const here = new Set(implementationsOf(exported.get(info.name) ?? []))
        const thereDeclarations =
          internalsModule.file.getExportedDeclarations().get(info.name) ?? []
        if (implementationsOf(thereDeclarations).some((declaration) => here.has(declaration)))
          continue
        violations.push({
          rule: 'different-implementation',
          entry,
          name: info.name,
          detail: `and \`${internalsEntry}\` exports a different declaration under that name. A public copy is a re-export or a deprecated alias of the internals one.`,
        })
      }
    }
  }
  return violations
}

const IMPORT = /import\s*\{([^}]*)\}\s*from\s*["']([^"']+)["']/g
const EXPORT_FROM = /export\s*\{([^}]*)\}\s*from\s*["']([^"']+)["']/g
const EXPORT_LOCAL = /export\s*\{([^}]*)\}\s*(?!\s*from)/g
const EXPORT_STAR = /export\s*\*\s*from\s*["']([^"']+)["']/g
const EXPORT_DECLARATION =
  /export\s+(?:async\s+)?(?:function\*?|const|let|var|class)\s+([A-Za-z_$][\w$]*)/g

function specifiers(list: string): Array<[local: string, exported: string]> {
  return list
    .split(',')
    .map((spec) => spec.trim())
    .filter(Boolean)
    .map((spec) => {
      const [local, exported] = spec.split(/\s+as\s+/).map((part) => part.trim())
      return [local!, exported ?? local!]
    })
}

function resolveRelative(file: string, specifier: string): string | undefined {
  if (!specifier.startsWith('.')) return undefined
  const parts = file.split('/').slice(0, -1)
  for (const part of specifier.split('/')) {
    if (part === '..') parts.pop()
    else if (part !== '.') parts.push(part)
  }
  return parts.join('/')
}

/**
 * Where a runtime export of a built module is declared, as `file#binding`, following re-exports,
 * imports and `const X = Y` aliases through the package's own chunks. Returns `undefined` when the
 * value comes from another package or cannot be traced.
 */
export function runtimeOrigin(
  readFile: (file: string) => string | null,
  file: string,
  exportedName: string,
  depth = 0,
): string | undefined {
  if (depth > 16) return undefined
  const source = readFile(file)
  if (source === null) return undefined
  for (const match of source.matchAll(EXPORT_FROM)) {
    for (const [local, exported] of specifiers(match[1]!)) {
      if (exported !== exportedName) continue
      const target = resolveRelative(file, match[2]!)
      return target ? runtimeOrigin(readFile, target, local, depth + 1) : undefined
    }
  }
  for (const match of source.matchAll(EXPORT_LOCAL)) {
    for (const [local, exported] of specifiers(match[1]!)) {
      if (exported === exportedName) return localOrigin(readFile, file, source, local, depth)
    }
  }
  for (const match of source.matchAll(EXPORT_DECLARATION)) {
    if (match[1] === exportedName) return `${file}#${exportedName}`
  }
  for (const match of source.matchAll(EXPORT_STAR)) {
    const target = resolveRelative(file, match[1]!)
    const found = target && runtimeOrigin(readFile, target, exportedName, depth + 1)
    if (found) return found
  }
  return undefined
}

function localOrigin(
  readFile: (file: string) => string | null,
  file: string,
  source: string,
  local: string,
  depth: number,
): string | undefined {
  for (const match of source.matchAll(IMPORT)) {
    for (const [imported, localName] of specifiers(match[1]!)) {
      if (localName !== local) continue
      const target = resolveRelative(file, match[2]!)
      return target ? runtimeOrigin(readFile, target, imported, depth + 1) : undefined
    }
  }
  const escaped = local.replace(/\$/g, '\\$')
  const alias = new RegExp(
    `(?:\\b(?:const|let|var)|,)\\s*${escaped}\\s*=\\s*([A-Za-z_$][\\w$]*)\\s*[,;\\n]`,
  ).exec(source)
  if (alias && alias[1] !== local) return localOrigin(readFile, file, source, alias[1]!, depth + 1)
  return `${file}#${local}`
}

/**
 * Runtime names a public entry shares with an internals path that trace back to different
 * bindings: `sanity.X !== internals.X`.
 */
export function findDifferentRuntimeImplementations(
  readFile: (file: string) => string | null,
  entries: ReadonlyMap<string, {js: string; runtimeNames: ReadonlySet<string>}>,
): V6Violation[] {
  const internals = [...entries].filter(([entry]) => isInternalsEntry(entry))
  const violations: V6Violation[] = []
  for (const [entry, {js, runtimeNames}] of entries) {
    if (classOf(entry) !== 'public') continue
    for (const [internalsEntry, internalsModule] of internals) {
      for (const name of runtimeNames) {
        if (name === OPAQUE_STAR || !internalsModule.runtimeNames.has(name)) continue
        const here = runtimeOrigin(readFile, js, name)
        const there = runtimeOrigin(readFile, internalsModule.js, name)
        if (here === undefined || there === undefined || here === there) continue
        violations.push({
          rule: 'different-implementation',
          entry,
          name,
          detail: `and \`${internalsEntry}\` exports a different runtime value under that name (${here} and ${there}).`,
        })
      }
    }
  }
  return violations
}

export function formatV6Violation({rule, entry, name, detail}: V6Violation): string {
  switch (rule) {
    case 'removed-from-public-entry':
      return (
        `\`${entry}\` exports \`${name}\` on the base branch, ${detail}. Removing an export from a public ` +
        'entry is a breaking change on v6: keep it, and deprecate it if v7 removes it.'
      )
    case 'missing-deprecation':
    case 'different-implementation':
      return `\`${entry}\` exports \`${name}\`, ${detail}`
    default: {
      const unknown: never = rule
      throw new Error(`Unknown rule ${unknown}`)
    }
  }
}
