/**
 * The v6 to v7 export changes report (SAPP-5180): every export of a `sanity` entry on v6 that v7
 * moves, removes, or keeps with another release tag, for people migrating and for agents that
 * write codemods. `v6-v7-export-changes.json` is the source of truth and
 * `v6-v7-export-changes.md` is rendered from it.
 *
 * Nothing here is a second list. The v6 side is read from the other major's branch through git:
 * its export surface and the `@deprecated` text it ships (`v7Deprecations.json`, or the source tag
 * for names that file leaves out). The v7 side is read from this branch: its tombstone manifest,
 * which decides the fate of every name it has, and its export surface for the rest (internals
 * entries and removed entries have no tombstones). The v6 facts are stored in `v6-surface.json`
 * when the report is generated, so a test can rebuild the whole report from this branch alone:
 * pull requests never fail on what the other branch did.
 */
import fs from 'node:fs'
import path from 'node:path'

import {ts} from 'ts-morph'

import {REPO_ROOT} from '../export-rules/check'
import {
  classOf,
  isInternalsEntry,
  type Kind,
  namesOf,
  OPAQUE_STAR,
  readSourceKinds,
  readSourceOrigins,
  readSourceReleaseLevels,
  type ReleaseTag,
  type Surface,
} from '../export-rules/engine'
import {isPublicEntry, readTypeDeclarations} from '../export-rules/typeOnly'
import {readTombstoneMessages, type TombstoneMessages} from '../export-rules/v6'
import {type AvailabilitySnapshot, indexAvailability} from './availability'

const REPORT_DIR = path.join(REPO_ROOT, 'packages/@repo/test-dts-exports/export-changes')
export const JSON_PATH = path.join(REPORT_DIR, 'v6-v7-export-changes.json')
export const MARKDOWN_PATH = path.join(REPORT_DIR, 'v6-v7-export-changes.md')
/** The v6 facts the report was built from (`readV6Facts`), generated with it. */
export const V6_SURFACE_PATH = path.join(REPORT_DIR, 'v6-surface.json')
const NOTES_PATH = path.join(REPORT_DIR, 'notes.json')
export const GENERATE_COMMAND = 'pnpm --filter @repo/test-dts-exports generate:v6-v7-export-changes'
/** Also rewrites `v6-surface.json` from the v6 branch: only for a sync of that branch into this one. */
export const REFRESH_V6_COMMAND = `${GENERATE_COMMAND}:refresh-v6`
/**
 * The report as `sanity` publishes it, `lib/export-changes.json`: plain data about each export v7
 * moved, removed or made `@internal`, and the v6 facts behind it. Nothing in `sanity` imports it.
 */
export const PUBLISHED_EXPORT_CHANGES_PATH = path.join(
  REPO_ROOT,
  'packages/sanity/src/_exports/exportChanges.json',
)
const INTERNALS = 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver'

const DEPRECATIONS_PATH = 'packages/sanity/src/_exports/v7Deprecations.json'
const MANIFEST_PATH = 'packages/sanity/src/_exports/tombstones/manifest.json'

export type Fate = 'kept' | 'moved' | 'removed'

/**
 * Why v7 removed an export: its code is gone, it lives on under another name, something else does
 * its job now, or its code lives on for Studio's own use and is no longer exported.
 */
export const REMOVAL_REASONS = ['code-deleted', 'renamed', 'superseded', 'internal-only'] as const
export type RemovalReason = (typeof REMOVAL_REASONS)[number]

const PULL_REQUEST_URL = 'https://github.com/sanity-io/sanity/pull/'

/** `unknown` when neither the v6 source nor a v7 tombstone tells, such as a name of another package. */
export type ExportKind = 'runtime' | 'type' | 'unknown'

export interface ExportChange {
  /** The name on v6. A move keeps the name. */
  name: string
  /** The v6 import path. */
  from: string
  kind: ExportKind
  fate: Fate
  /** Where v7 exports it, for `moved`: a `sanity` entry or another package. */
  to?: string
  /** The v7 name, for a move that also renames it. */
  toName?: string
  /** For `moved`: v6 already exports it from `to` too, and v7 keeps only that one. */
  alsoOnV6?: true
  /**
   * For `moved` to a `sanity` entry: the first stable v6 release whose `to` entry exports
   * `toName ?? name`, looked up in every release back to 6.0.0, so a name that has been there
   * since 6.0.0 says `6.0.0`. A plugin that imports it from `to` needs at least this `sanity`
   * version on v6. A version above `v6Releases.publishedThrough` is the planned next release:
   * the v6 branch exports it and no stable release does yet. Absent for a move to another
   * package, whose version `sanity` does not decide.
   */
  v6Since?: string
  /**
   * v7's tombstone message: what replaces a removed export, or how to import a moved one. For an
   * entry that never gets tombstones, the manifest's `removals` note says the same.
   */
  note?: string
  /** For `removed`: why v7 removed it. */
  reason?: RemovalReason
  /** For `removed`: the pull request that removed it. */
  pullRequest?: {number: number; url: string}
  /** The `@deprecated` text v6 ships for this export. */
  v6Deprecation?: string
  /** The release tags on each major, for `kept`. */
  tags?: {v6: ReleaseTag; v7: ReleaseTag}
  /** The module that declares it on v6, or `null` when another package does. */
  declaredIn: string | null
  /**
   * The declaration it stands for, when v6 declares it as `type X = Y` or `const X = Y` of an
   * imported `Y`, such as the aliases of `sanity/desk`.
   */
  aliasOf?: {module: string; name: string}
}

/** The keys the docs site accepts for authored notes. */
export const NOTE_KEYS = ['moved', 'moved-internal', 'removed', 'promoted', 'release-tags'] as const
export type NoteKey = (typeof NOTE_KEYS)[number]
export type ReportNotes = Partial<Record<NoteKey, string>>

export function readNotes(): ReportNotes {
  return JSON.parse(fs.readFileSync(NOTES_PATH, 'utf8'))
}

export interface ExportChangesReport {
  generatedBy: string
  v6: string
  v7: string
  /** The stable v6 releases `v6Since` was read from, and the release it plans for the rest. */
  v6Releases?: {publishedThrough: string; planned: string}
  /** Authored text the docs site shows beside the changes. */
  notes?: ReportNotes
  changes: ExportChange[]
  /** v7 tombstones for names that the v6 entry does not export. */
  unmatchedTombstones: {entry: string; name: string}[]
}

type PublishedChange =
  | {movedTo: string; name?: string; kind: ExportKind; v6Since?: string | null}
  | {removed: string; kind: ExportKind}

function isSanityEntry(specifier: string): boolean {
  return specifier === 'sanity' || specifier.startsWith('sanity/')
}

/**
 * Each export v7 moved or removed, by v6 entry and name. The keys that start with `$` are not
 * entries: `$v6` holds the v6 releases and the first release of each name on the internals
 * entries, and `$internal` the exports v7 keeps but makes `@internal`, except those of an
 * internals entry. A move to a `sanity` entry always has `v6Since`, `null` when no v6 release
 * exports it there: a reader must not take a missing one as "any v6 has it".
 */
export function publishedExportChanges(
  report: ExportChangesReport,
  availability: AvailabilitySnapshot,
): Record<string, unknown> {
  const entries: Record<string, Record<string, PublishedChange>> = {}
  const internal: Record<string, Record<string, {kind: ExportKind; v6Tag: ReleaseTag}>> = {}
  for (const change of report.changes) {
    if (change.fate === 'kept') {
      if (change.tags?.v7 !== 'internal' || change.from.startsWith(INTERNALS)) continue
      internal[change.from] ??= {}
      internal[change.from]![change.name] = {kind: change.kind, v6Tag: change.tags.v6}
      continue
    }
    entries[change.from] ??= {}
    entries[change.from]![change.name] =
      change.fate === 'moved'
        ? {
            movedTo: change.to!,
            ...(change.toName ? {name: change.toName} : {}),
            kind: change.kind,
            ...(isSanityEntry(change.to!) ? {v6Since: change.v6Since ?? null} : {}),
          }
        : {removed: change.note!, kind: change.kind}
  }
  return {
    ...entries,
    $v6: {
      releases: report.v6Releases,
      internalsFirstAvailable: Object.fromEntries(
        Object.entries(availability.firstAvailable).filter(
          ([entry]) => entry === INTERNALS || entry.startsWith(`${INTERNALS}/`),
        ),
      ),
    },
    $internal: internal,
  }
}

/** What the report needs to know about one v6 export. */
export interface V6Export {
  kind: Kind
  declaredIn: string | null
  aliasOf: {module: string; name: string} | null
  tag: ReleaseTag | null
  deprecation: string | null
  /**
   * For a type-only export of a public entry: the name `declaredIn` declares it under, when the
   * export renames it, and its printed declarations, for the type-only rule
   * (`export-rules/typeOnly.ts`).
   */
  declaredName?: string | null
  declarationTexts?: readonly string[] | null
}

export type V6Facts = ReadonlyMap<string, ReadonlyMap<string, V6Export>>

export interface V7Facts {
  kinds: ReadonlyMap<string, ReadonlyMap<string, Kind>>
  origins: ReadonlyMap<string, ReadonlyMap<string, string | null>>
  tags: ReadonlyMap<string, ReadonlyMap<string, ReleaseTag>>
  messages: TombstoneMessages
  tombstoneKinds: ReadonlyMap<string, ReadonlyMap<string, 'value' | 'type'>>
  /** The manifest's removal facts: of removal tombstones, and of its `removals`, which carry a note. */
  removals: ReadonlyMap<string, ReadonlyMap<string, RemovalFacts>>
}

/** What the tombstone manifest says about one removal. */
export interface RemovalFacts {
  reason?: string
  pr?: number
  /** The comment `generate.mjs` writes above the tombstone. */
  removed?: string
  /** For a `removals` entry, which has no tombstone message. */
  note?: string
}

type Read = (repoPath: string) => string | null

const everyEntry = () => true

/** Reads files of this checkout, like `gitReader` reads a ref. */
export function workingTreeReader(): Read {
  return (repoPath) => {
    try {
      return fs.readFileSync(path.join(REPO_ROOT, repoPath), 'utf8')
    } catch {
      return null
    }
  }
}

/** The declaration an export reaches, and the first `@deprecated` text on the way there. */
interface Reached {
  file: string
  name: string
  /**
   * Whether the way passed through `type X = Y` or `const X = Y` of an imported `Y`. Only the
   * first such alias is followed: `Y` is the name the alias points users to.
   */
  aliased: boolean
  deprecation: string | null
}

function deprecationOf(node: ts.Node): string | null {
  const tag = ts.getJSDocTags(node).find((jsDoc) => jsDoc.tagName.text === 'deprecated')
  const text = tag && ts.getTextOfJSDocComment(tag.comment)
  return text ? text.replace(/\s+/g, ' ').trim() : null
}

function declaredNames(statement: ts.Statement): string[] {
  if (ts.isVariableStatement(statement)) {
    return statement.declarationList.declarations.map((declaration) => declaration.name.getText())
  }
  const name = (statement as {name?: ts.Node}).name
  return name && ts.isIdentifier(name) ? [name.text] : []
}

/** `Y` of `type X = Y` or `const X = Y`, where `Y` is a plain identifier. */
function aliasedIdentifier(statement: ts.Statement): string | null {
  if (ts.isTypeAliasDeclaration(statement)) {
    const type = statement.type
    return ts.isTypeReferenceNode(type) && !type.typeArguments && ts.isIdentifier(type.typeName)
      ? type.typeName.text
      : null
  }
  if (ts.isVariableStatement(statement)) {
    const [declaration] = statement.declarationList.declarations
    return declaration?.initializer && !declaration.type && ts.isIdentifier(declaration.initializer)
      ? declaration.initializer.text
      : null
  }
  return null
}

/**
 * Follows an export from a module of the package to the declaration it stands for, through
 * re-exports, renames, imports and aliases of imported names, as far as relative imports go.
 */
function declarationReacher(read: Read): (file: string, name: string) => Reached | null {
  const parsed = new Map<string, ts.SourceFile | null>()
  const parse = (file: string) => {
    if (!parsed.has(file)) {
      const text = read(file)
      parsed.set(
        file,
        text === null ? null : ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true),
      )
    }
    return parsed.get(file)!
  }
  const resolveModule = (from: string, specifier: string) => {
    if (!specifier.startsWith('.')) return null
    const base = path.posix.join(path.posix.dirname(from), specifier)
    return (
      [`${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`].find(
        (file) => parse(file) !== null,
      ) ?? null
    )
  }
  const reach = (
    file: string,
    name: string,
    via: Omit<Reached, 'file' | 'name'>,
    depth: number,
  ): Reached | null => {
    const source = depth > 16 ? null : parse(file)
    if (!source) return null
    const imports = new Map<string, {module: string; name: string}>()
    for (const statement of source.statements) {
      if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier))
        continue
      const bindings = statement.importClause?.namedBindings
      if (!bindings || !ts.isNamedImports(bindings)) continue
      for (const element of bindings.elements) {
        imports.set(element.name.text, {
          module: statement.moduleSpecifier.text,
          name: (element.propertyName ?? element.name).text,
        })
      }
    }
    const throughImport = (local: string, deprecation: string | null, aliased: boolean) => {
      const imported = imports.get(local)
      const module = imported && resolveModule(file, imported.module)
      return module ? reach(module, imported.name, {deprecation, aliased}, depth + 1) : null
    }
    for (const statement of source.statements) {
      if (!declaredNames(statement).includes(name)) continue
      const deprecation = via.deprecation ?? deprecationOf(statement)
      const alias = via.aliased ? null : aliasedIdentifier(statement)
      const reached = alias ? throughImport(alias, deprecation, true) : null
      return reached ?? {file, name, aliased: via.aliased, deprecation}
    }
    for (const statement of source.statements) {
      if (!ts.isExportDeclaration(statement)) continue
      const specifier =
        statement.moduleSpecifier && ts.isStringLiteral(statement.moduleSpecifier)
          ? statement.moduleSpecifier.text
          : null
      const clause = statement.exportClause
      if (!clause && specifier) {
        const module = resolveModule(file, specifier)
        const reached = module && reach(module, name, via, depth + 1)
        if (reached) return reached
        continue
      }
      if (!clause || !ts.isNamedExports(clause)) continue
      for (const element of clause.elements) {
        if (element.name.text !== name) continue
        const original = (element.propertyName ?? element.name).text
        const deprecation = via.deprecation ?? deprecationOf(statement) ?? deprecationOf(element)
        if (specifier) {
          const module = resolveModule(file, specifier)
          return module ? reach(module, original, {...via, deprecation}, depth + 1) : null
        }
        if (imports.has(original)) return throughImport(original, deprecation, via.aliased)
        return original === name ? null : reach(file, original, {...via, deprecation}, depth + 1)
      }
    }
    return null
  }
  return (file, name) => reach(file, name, {deprecation: null, aliased: false}, 0)
}

/** The source barrel of each entry, by the `monorepo` or `source` condition. */
function sourceBarrels(read: Read): Map<string, string> {
  const {exports} = JSON.parse(read('packages/sanity/package.json') ?? '{}') as {
    exports?: Record<string, string | Record<string, string>>
  }
  const barrels = new Map<string, string>()
  for (const [subpath, target] of Object.entries(exports ?? {})) {
    const source = typeof target === 'object' ? (target.monorepo ?? target.source) : undefined
    if (!source?.endsWith('.ts') && !source?.endsWith('.tsx')) continue
    const entry = subpath === '.' ? 'sanity' : `sanity/${subpath.replace(/^\.\//, '')}`
    barrels.set(entry, path.posix.join('packages/sanity', source))
  }
  return barrels
}

/** Every export of every entry of the v6 branch, read through `read`. */
export function readV6Facts(read: Read): V6Facts {
  const kinds = readSourceKinds(read, everyEntry)
  const origins = readSourceOrigins(read, everyEntry)
  const tags = readSourceReleaseLevels(read, everyEntry)
  const barrels = sourceBarrels(read)
  const reach = declarationReacher(read)
  const typeDeclarations = readTypeDeclarations(read, isPublicEntry)
  const shipped = JSON.parse(read(DEPRECATIONS_PATH) ?? '{}') as Record<
    string,
    Record<string, string>
  >
  return new Map(
    [...kinds].map(([entry, names]) => [
      entry,
      new Map(
        [...names]
          .filter(([name]) => name !== OPAQUE_STAR)
          .map(([name, kind]): [string, V6Export] => {
            const declaredIn = origins.get(entry)?.get(name) ?? null
            const barrel = barrels.get(entry)
            const reached = barrel ? reach(barrel, name) : null
            const aliasOf =
              reached?.aliased && (reached.file !== declaredIn || reached.name !== name)
                ? {module: reached.file, name: reached.name}
                : null
            const declaration =
              kind === 'type' && isPublicEntry(entry) ? typeDeclarations(entry, name) : null
            return [
              name,
              {
                kind,
                declaredIn,
                aliasOf,
                tag: tags.get(entry)?.get(name) ?? null,
                deprecation:
                  shipped[entry]?.[name] ??
                  reached?.deprecation ??
                  (declaredIn ? (reach(declaredIn, name)?.deprecation ?? null) : null),
                declaredName: declaration && declaration.name !== name ? declaration.name : null,
                declarationTexts: declaration?.texts.length ? declaration.texts : null,
              },
            ]
          }),
      ),
    ]),
  )
}

/** This major's surface without its tombstones, and its tombstone manifest. */
export function readV7Facts(read: Read): V7Facts {
  const manifest = JSON.parse(read(MANIFEST_PATH) ?? '{"tombstones": {}}') as {
    tombstones: Record<
      string,
      ({name: string; kind: 'value' | 'type'; message: string} & Omit<RemovalFacts, 'note'>)[]
    >
    removals?: Record<string, ({name: string; message: string} & Omit<RemovalFacts, 'note'>)[]>
  }
  const entryOf = (subpath: string) =>
    subpath === '.' ? 'sanity' : `sanity/${subpath.replace(/^\.\//, '')}`
  const removals = new Map<string, Map<string, RemovalFacts>>()
  const addRemoval = (subpath: string, name: string, facts: RemovalFacts) => {
    const entry = entryOf(subpath)
    removals.set(entry, (removals.get(entry) ?? new Map()).set(name, facts))
  }
  for (const [subpath, tombstones] of Object.entries(manifest.tombstones)) {
    for (const {name, message, reason, pr, removed} of tombstones) {
      if (!message.startsWith('Moved to')) addRemoval(subpath, name, {reason, pr, removed})
    }
  }
  for (const [subpath, records] of Object.entries(manifest.removals ?? {})) {
    for (const {name, message, reason, pr} of records) {
      addRemoval(subpath, name, {reason, pr, note: message})
    }
  }
  return {
    removals,
    kinds: readSourceKinds(read, everyEntry),
    origins: readSourceOrigins(read, everyEntry),
    tags: readSourceReleaseLevels(read, everyEntry),
    messages: readTombstoneMessages(read),
    tombstoneKinds: new Map(
      Object.entries(manifest.tombstones).map(([subpath, names]) => [
        entryOf(subpath),
        new Map(names.map(({name, kind}) => [name, kind])),
      ]),
    ),
  }
}

const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

type Resolution = Pick<ExportChange, 'fate' | 'to' | 'toName' | 'note' | 'reason' | 'pullRequest'>

function fromTombstone(message: string): Resolution {
  const moved = /^Moved to `([^`]+)`/.exec(message)
  return moved ? {fate: 'moved', to: moved[1], note: message} : {fate: 'removed', note: message}
}

/**
 * The entry a v6 `@deprecated` text sends the export to, and its name there when the text names
 * one: "moves this to `entry`", "moves this to `entry` as `Name`", "Import from `entry`",
 * "Import `Name` from `entry`".
 */
function deprecationTarget(text: string): {entry: string; name?: string} | null {
  const moved = /moves this to `([^`]+)`(?: as `([A-Za-z_$][\w$]*)`)?/.exec(text)
  if (moved) return moved[2] ? {entry: moved[1]!, name: moved[2]} : {entry: moved[1]!}
  const imported = /^Import (?:`\{?([A-Za-z_$][\w$]*)\}?` )?from `([^`]+)`/.exec(text)
  if (!imported) return null
  return imported[1] ? {entry: imported[2]!, name: imported[1]} : {entry: imported[2]!}
}

/**
 * Internal entries that are never where an export moved to for users: no tombstone or deprecation
 * may point to them, like `movedTo` in the export rules.
 */
const NOT_DESTINATIONS: ReadonlySet<string> = new Set([
  'sanity/_singletons',
  'sanity/_unstable-embedded',
])

/** Public entries first, then the internals entries, then the other internal ones. */
function targetRank(entry: string): number {
  if (classOf(entry) === 'public') return 0
  return isInternalsEntry(entry) ? 1 : 2
}

const rank = (entries: string[]) =>
  entries.toSorted((a, b) => targetRank(a) - targetRank(b) || compare(a, b))

function exportKind(v6: Kind, tombstone: 'value' | 'type' | undefined): ExportKind {
  const kind = v6 === 'unknown' ? (tombstone ?? 'unknown') : v6
  return kind === 'value' ? 'runtime' : kind
}

/** The report, from both majors' facts. Deterministic: sorted by v6 entry, then name. */
export function buildReport(
  v6: V6Facts,
  v7: V7Facts,
  refs: {v6: string; v7: string},
  availability?: AvailabilitySnapshot,
  notes?: ReportNotes,
) {
  const firstAvailable = availability && indexAvailability(availability)
  const surface: Surface = namesOf(v7.kinds)
  const changes: ExportChange[] = []
  for (const [entry, names] of v6) {
    for (const [name, info] of names) {
      const base = {
        name,
        from: entry,
        kind: exportKind(info.kind, v7.tombstoneKinds.get(entry)?.get(name)),
      }
      const details = {
        ...(info.deprecation ? {v6Deprecation: info.deprecation} : {}),
        declaredIn: info.declaredIn,
        ...(info.aliasOf ? {aliasOf: info.aliasOf} : {}),
      }
      if (!v7.messages.get(entry)?.has(name) && surface.get(entry)?.has(name)) {
        const v7Tag = v7.tags.get(entry)?.get(name)
        if (info.tag && v7Tag && info.tag !== v7Tag) {
          changes.push({...base, fate: 'kept', ...details, tags: {v6: info.tag, v7: v7Tag}})
        }
        continue
      }
      const resolution = resolve(entry, name, info)
      const alsoOnV6 =
        resolution.fate === 'moved' && v6.get(resolution.to ?? '')?.has(resolution.toName ?? name)
      const v6Since =
        resolution.fate === 'moved'
          ? firstAvailable?.get(resolution.to ?? '')?.get(resolution.toName ?? name)
          : undefined
      changes.push({
        ...base,
        ...resolution,
        ...(alsoOnV6 ? {alsoOnV6: true} : {}),
        ...(v6Since ? {v6Since} : {}),
        ...details,
      })
    }
  }

  /** A removal with the reason and pull request the manifest records for it. */
  function withRemoval(resolution: Resolution, entry: string, name: string): Resolution {
    if (resolution.fate !== 'removed') return resolution
    const {reason, pr} = v7.removals.get(entry)?.get(name) ?? {}
    return {
      ...resolution,
      ...(reason ? {reason: reason as RemovalReason} : {}),
      ...(pr ? {pullRequest: {number: pr, url: `${PULL_REQUEST_URL}${pr}`}} : {}),
    }
  }

  /** The other entries v7 exports `name` from, declared in one of `modules`. */
  function exportingEntries(entry: string, name: string, modules: (string | null | undefined)[]) {
    const declared = new Set(modules.filter((module): module is string => Boolean(module)))
    return rank(
      [...surface]
        .filter(
          ([other, names]) => other !== entry && !NOT_DESTINATIONS.has(other) && names.has(name),
        )
        .map(([other]) => other)
        .filter((other) => declared.has(v7.origins.get(other)?.get(name) ?? '')),
    )
  }

  /**
   * Where v7 took a name a v6 entry exports and v7's entry does not, by the first of: v7's
   * tombstone for it there; the other entries v7 exports the same declaration from under the same
   * name; the entry v6's `@deprecated` text sends it to, by what v7 exports or tombstones there;
   * and for an alias, the entries v7 exports the declaration it stands for from, under that
   * declaration's name. A same-named export of another entry backed by none of these is a
   * homonym, and the name is removed. A `removals` note explains only a removal: a name that moved
   * stays moved, and `findUnexplainedRemovals` flags its record.
   */
  function resolve(entry: string, name: string, info: V6Export): Resolution {
    const message = v7.messages.get(entry)?.get(name)
    if (message) return withRemoval(fromTombstone(message), entry, name)
    const resolution = resolveWithoutTombstone(entry, name, info)
    const note = v7.removals.get(entry)?.get(name)?.note
    return note && resolution.fate === 'removed'
      ? withRemoval({fate: 'removed', note}, entry, name)
      : resolution
  }

  function resolveWithoutTombstone(entry: string, name: string, info: V6Export): Resolution {
    const [to] = exportingEntries(entry, name, [info.declaredIn, info.aliasOf?.module])
    if (to) return {fate: 'moved', to}
    const said = info.deprecation ? deprecationTarget(info.deprecation) : null
    if (said) {
      const target = said.name ?? name
      const rename = target === name ? {} : {toName: target}
      if (surface.get(said.entry)?.has(target)) return {fate: 'moved', to: said.entry, ...rename}
      const there = v7.messages.get(said.entry)?.get(target)
      if (there) {
        const followed = fromTombstone(there)
        return followed.fate === 'moved'
          ? {...followed, ...rename}
          : withRemoval(followed, said.entry, target)
      }
    }
    if (info.aliasOf && info.aliasOf.name !== name) {
      const [aliasTo] = exportingEntries(entry, info.aliasOf.name, [info.aliasOf.module])
      if (aliasTo) return {fate: 'moved', to: aliasTo, toName: info.aliasOf.name}
    }
    return {fate: 'removed'}
  }
  const unmatchedTombstones = [...v7.messages].flatMap(([entry, names]) =>
    [...names.keys()].filter((name) => !v6.get(entry)?.has(name)).map((name) => ({entry, name})),
  )
  return {
    generatedBy: GENERATE_COMMAND,
    v6: refs.v6,
    v7: refs.v7,
    ...(availability
      ? {
          v6Releases: {
            publishedThrough: availability.publishedThrough,
            planned: availability.planned,
          },
        }
      : {}),
    ...(notes && Object.keys(notes).length > 0 ? {notes} : {}),
    changes: changes.toSorted((a, b) => compare(a.from, b.from) || compare(a.name, b.name)),
    unmatchedTombstones: unmatchedTombstones.toSorted(
      (a, b) => compare(a.entry, b.entry) || compare(a.name, b.name),
    ),
  } satisfies ExportChangesReport
}

/**
 * The v6 facts as `v6-surface.json` stores them: every export of every entry, sorted, so the
 * tests can build the whole report from them and this branch without reading the v6 branch.
 */
export function serializeV6Facts(facts: V6Facts): string {
  const entries = [...facts]
    .toSorted(([a], [b]) => compare(a, b))
    .map(([entry, names]) => [
      entry,
      Object.fromEntries(
        [...names]
          .toSorted(([a], [b]) => compare(a, b))
          .map(([name, facts]) => [
            name,
            Object.fromEntries(Object.entries(facts).filter(([, value]) => value !== null)),
          ]),
      ),
    ])
  return `${JSON.stringify(Object.fromEntries(entries), null, 2)}\n`
}

export function readV6Surface(): V6Facts {
  const stored = JSON.parse(fs.readFileSync(V6_SURFACE_PATH, 'utf8')) as Record<
    string,
    Record<string, Partial<V6Export> & {kind: Kind}>
  >
  return new Map(
    Object.entries(stored).map(([entry, names]) => [
      entry,
      new Map(
        Object.entries(names).map(([name, facts]) => [
          name,
          {
            declaredIn: null,
            aliasOf: null,
            tag: null,
            deprecation: null,
            ...facts,
          },
        ]),
      ),
    ]),
  )
}

const FATES: readonly Fate[] = ['moved', 'removed', 'kept']
const KINDS: readonly ExportKind[] = ['runtime', 'type', 'unknown']
const FATE_HEADINGS: Record<Fate, string> = {
  moved: 'Moved',
  removed: 'Removed',
  kept: 'Kept, with another release tag',
}

const PART_HEADINGS: Record<ExportKind, string> = {
  runtime: 'Runtime exports',
  type: 'Type-only exports',
  unknown: 'Exports of unknown kind',
}

const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim()

function table(rows: string[][]): string[] {
  const widths = rows[0]!.map((_, column) => Math.max(3, ...rows.map((row) => row[column]!.length)))
  const line = (row: string[]) =>
    `| ${row.map((value, column) => value.padEnd(widths[column]!)).join(' | ')} |`
  return [
    line(rows[0]!),
    `| ${widths.map((width) => '-'.repeat(width)).join(' | ')} |`,
    ...rows.slice(1).map(line),
  ]
}

const REASON_LABELS: Record<RemovalReason, string> = {
  'code-deleted': 'Code deleted',
  'renamed': 'Renamed',
  'superseded': 'Superseded',
  'internal-only': "Kept for Studio's own use and unexported",
}

function removalSuffix({reason, pullRequest}: ExportChange): string {
  if (!reason) return ''
  const label = REASON_LABELS[reason]
  return pullRequest ? ` ${label} in [#${pullRequest.number}](${pullRequest.url}).` : ` ${label}.`
}

/** A removal notice that says no more than that v7 removed or renamed the export. */
const BARE_REMOVAL = /^(?:Removed|Renamed) in v7[.:]?$/
/** The pull request goes in its own field and a ticket never goes in a notice users read. */
const REFERENCE = /#\d+|\b[A-Z][A-Z0-9]+-\d+\b/
/**
 * A claim that nobody outside Studio used an export, which code outside Studio may well have done.
 * A notice says what Studio itself does or did instead.
 */
const NO_OUTSIDE_USE =
  /\b(?:nothing|nobody|no one|no code|no plugin)\b[^.]*\boutside\b|\bno (?:public|outside|external) (?:use|users|importers?)\b|\bonly used (?:inside|in|by)\b|\bunused\b|\bnothing (?:else )?(?:imports|imported|uses|used)\b/i
/**
 * The migration a notice opens with after "Removed in v7.", which the docs page drops: delete the
 * usage, swap in a replacement, adapt to one that works differently, or go without.
 */
const MIGRATION_KIND =
  /^Removed in v7\. (?:Delete the usage|There is no replacement|Use .+?(?: instead\b|, which works? differently: ))/

/**
 * What is missing from the explanation of a removal: a reason from `REMOVAL_REASONS`, and a note
 * that says what to do, why the export went and what replaces it, in plain words.
 */
function removalProblems(note: string | undefined, reason: string | undefined): string[] {
  const problems: string[] = []
  if (!reason || !(REMOVAL_REASONS as readonly string[]).includes(reason)) {
    problems.push(
      `its reason is ${JSON.stringify(reason)}, not one of ${REMOVAL_REASONS.join(', ')}`,
    )
  }
  const text = note ? oneLine(note) : ''
  if (!text || BARE_REMOVAL.test(text)) {
    problems.push(`its notice ${JSON.stringify(text)} does not say why it went`)
  } else if (REFERENCE.test(text)) {
    problems.push('its notice names a pull request or a ticket, which belongs in `pr`')
  }
  if (!MIGRATION_KIND.test(text)) {
    problems.push(
      'its notice does not say what to do after "Removed in v7.": "Delete the usage: …", "Use `X` from `entry` instead.", "Use `X` from `entry`, which works differently: …" or "There is no replacement: …"',
    )
  }
  if (NO_OUTSIDE_USE.test(text)) {
    problems.push('its notice claims nobody outside Studio used it; say what Studio does instead')
  }
  return problems
}

/**
 * Removals the report does not explain, and manifest removal facts that do not hold together: a
 * `removals` entry for a name the report does not list as removed, or a `removed` comment that
 * names another pull request than `pr`. The generator refuses to write a report with any.
 */
export function findUnexplainedRemovals(report: ExportChangesReport, v7: V7Facts): string[] {
  const problems = report.changes
    .filter(({fate}) => fate === 'removed')
    .flatMap(({from, name, note, reason}) =>
      removalProblems(note, reason).map((problem) => `${name} in ${from}: ${problem}`),
    )
  const removed = new Set(
    report.changes.filter(({fate}) => fate === 'removed').map(({from, name}) => `${from} ${name}`),
  )
  for (const [entry, names] of v7.removals) {
    for (const [name, {reason, pr, removed: comment, note}] of names) {
      const where = `${name} in ${entry}`
      const message = v7.messages.get(entry)?.get(name)
      if (message !== undefined && !removed.has(`${entry} ${name}`)) {
        problems.push(...removalProblems(message, reason).map((problem) => `${where}: ${problem}`))
      }
      if (note !== undefined && !removed.has(`${entry} ${name}`)) {
        problems.push(
          `${where}: listed under \`removals\`, but v6 does not export it there or v7 still does`,
        )
      }
      if (comment && NO_OUTSIDE_USE.test(comment)) {
        problems.push(
          `${where}: its \`removed\` comment claims nobody outside Studio used it; say what Studio does instead`,
        )
      }
      const named = comment && /#(\d+)/.exec(comment)?.[1]
      if (named && Number(named) !== pr) {
        problems.push(`${where}: its \`removed\` comment names #${named}, its \`pr\` is ${pr}`)
      }
    }
  }
  return problems
}

function describe(change: ExportChange): string {
  const head = `- \`${change.name}\` (${change.kind})`
  switch (change.fate) {
    case 'moved': {
      const rest = change.note && oneLine(change.note.replace(/^Moved to `[^`]+`\.?/, ''))
      const what = change.toName ? `\`${change.toName}\` ` : ''
      const where = change.alsoOnV6
        ? `v7 keeps it only on \`${change.to}\`, which has it on v6 too: import ${what}from there.`
        : `import ${what}from \`${change.to}\`.`
      const since = change.v6Since ? ` On v6 from ${change.v6Since}.` : ''
      return `${head}: ${where}${since}${rest ? ` ${rest}` : ''}`
    }
    case 'removed': {
      if (change.note) return `${head}: ${oneLine(change.note)}${removalSuffix(change)}`
      return change.v6Deprecation
        ? `${head}: no v7 tombstone. v6 says: ${oneLine(change.v6Deprecation)}`
        : `${head}: no v7 tombstone.`
    }
    case 'kept':
      return `${head}: \`@${change.tags!.v6}\` on v6, \`@${change.tags!.v7}\` on v7.`
    default: {
      const unknown: never = change.fate
      throw new Error(`Unknown fate ${unknown}`)
    }
  }
}

export function renderMarkdown(report: ExportChangesReport): string {
  const ofKind = (kind: ExportKind) => report.changes.filter((change) => change.kind === kind)
  const count = (changes: ExportChange[], fate: Fate) =>
    changes.filter((change) => change.fate === fate).length
  const parts = KINDS.map((kind) => ({kind, changes: ofKind(kind)})).filter(
    ({kind, changes}) => kind !== 'unknown' || changes.length > 0,
  )
  const lines = [
    '# Studio v6 to v7 export changes',
    '',
    `Generated from \`v6-v7-export-changes.json\` by \`${report.generatedBy}\`. Do not edit by hand.`,
    '',
    `Every export of a \`sanity\` entry on v6 (\`${report.v6}\`) that v7 (\`${report.v7}\`) moves, removes, or keeps with another release tag. A moved export keeps its name unless its line names the new one. A removed export first says what to do: delete the usage, use a replacement instead, use one that works differently, or go without one. It also says why it went and links the pull request that removed it. The JSON also has the \`@deprecated\` text v6 ships for each export and the module that declares it on v6.`,
    '',
    'Runtime exports and type-only exports are listed in separate parts. A name that is both a value and a type, such as a class or an enum, is a runtime export.',
    '',
    ...Object.entries(report.notes ?? {}).flatMap(([key, text]) => [`**${key}**: ${text}`, '']),
    ...table([
      ['Part', ...FATES.map((fate) => FATE_HEADINGS[fate]), 'Total'],
      ...parts.map(({kind, changes}) => [
        PART_HEADINGS[kind],
        ...FATES.map((fate) => String(count(changes, fate))),
        String(changes.length),
      ]),
    ]),
  ]
  for (const {kind, changes: ofPart} of parts) {
    lines.push(
      '',
      `## ${PART_HEADINGS[kind]}`,
      '',
      ...table([
        ['Fate', 'Count'],
        ...FATES.map((fate) => [FATE_HEADINGS[fate], String(count(ofPart, fate))]),
        ['Total', String(ofPart.length)],
      ]),
    )
    const entries = [...new Set(ofPart.map((change) => change.from))]
    for (const entry of entries) {
      lines.push('', `### \`${entry}\``)
      for (const fate of FATES) {
        const changes = ofPart.filter((change) => change.from === entry && change.fate === fate)
        if (changes.length === 0) continue
        lines.push(
          '',
          `#### ${FATE_HEADINGS[fate]} (${changes.length})`,
          '',
          ...changes.map(describe),
        )
      }
    }
  }
  if (report.unmatchedTombstones.length > 0) {
    lines.push(
      '',
      '## v7 tombstones for names v6 does not export',
      '',
      ...report.unmatchedTombstones.map(({entry, name}) => `- \`${name}\` in \`${entry}\``),
    )
  }
  return `${lines.join('\n')}\n`
}
