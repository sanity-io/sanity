/**
 * Reads the built `sanity` package and applies the export rules to it, as findings. The tests,
 * `generateBaseline.ts` and `releaseCheck.ts` all start here, so they agree on what each rule
 * finds. Build `sanity` first.
 */
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {Project, type SourceFile} from 'ts-morph'

import {EXPORT_RULES_ALLOW_LIST} from './allowList'
import {type Baseline, BASELINE_PATH, type Finding} from './baseline'
import {
  compareContracts,
  CONTRACT_PATH,
  type ContractStatus,
  findContractViolations,
  type InternalsContract,
  type InternalsSurface,
} from './contract'
import {
  classOf,
  collectExports,
  type ExportInfo,
  findDuplicates,
  findInternalsMissingOnV7,
  findMovedTypes,
  findNamesOutsideFolder,
  findRuntimeDuplicates,
  findSharedPathsMissingOnV6,
  findTagDemotions,
  findTypesMovedToInternals,
  findViolations,
  formatViolation,
  gitReader,
  hasAtRuntime,
  isInternalsEntry,
  isTypeOnlyExport,
  type Kind,
  type Major,
  namesOf,
  readPackageEntries,
  readRuntimeExportNames,
  readSourceKinds,
  readSourceOrigins,
  readSourceReleaseLevels,
  type ReleaseLevels,
  releaseLevel,
  readSourceSurface,
  type Rule,
  staleAllowListNames,
  typeOnlyAllowListNames,
  unallowedViolations,
  type Violation,
} from './engine'
import {BRANCH_REFS, MAJOR} from './entries'
import {
  type Deprecations,
  isPublicEntry,
  newestPublishedVersion,
  readPublishedDeprecations,
  readPublishedSurface,
  readTypeDeclarations,
  sourceFiles,
  typeOnlyRemovalReason,
} from './typeOnly'
import {
  findDifferentRuntimeImplementations,
  findDifferentTypeImplementations,
  findMissingDeprecations,
  findRemovedPublicExports,
  formatV6Violation,
  readTombstoneMessages,
  type V6Rule,
  type V6Violation,
  withoutTombstoneBlocks,
} from './v6'

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..')
const SANITY_DIR = path.join(REPO_ROOT, 'packages/sanity')

/**
 * The type-only names each public entry exports on v6 tagged `@internal`, read from the v6 facts
 * committed with the v6 to v7 export changes report. Empty on v6, which has no such file.
 */
function readV6InternalTypes(): ReadonlyMap<string, ReadonlySet<string>> {
  const file = path.join(
    REPO_ROOT,
    'packages/@repo/test-dts-exports/export-changes/v6-surface.json',
  )
  if (!fs.existsSync(file)) return new Map()
  const surface = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<
    string,
    Record<string, {kind: Kind; tag?: string}>
  >
  return new Map(
    Object.entries(surface).map(([entry, names]) => [
      entry,
      new Set(
        Object.entries(names)
          .filter(([, facts]) => facts.kind === 'type' && facts.tag === 'internal')
          .map(([name]) => name),
      ),
    ]),
  )
}

/** The rules every major applies to each entry on its own. */
export const SHARED_RULES = [
  'untagged',
  'internal-on-public',
  'public-on-internal',
  'not-internal-on-internals',
  'tombstone-on-internals',
  'outside-folder',
] as const satisfies readonly Rule[]

/** The rules a major applies to its own build, on top of the shared ones. */
const MAJOR_RULES = {
  v6: [
    'duplicate',
    'removed-from-public-entry',
    'different-implementation',
    'contract-missing',
    'contract-kind',
    'contract-extra',
  ],
  v7: ['runtime-duplicate', 'contract-missing', 'contract-kind'],
} as const satisfies Record<Major, readonly (Rule | V6Rule)[]>

/**
 * The rules a major applies to its own build that the baseline never lists, so a violation fails
 * from the first pull request that has it.
 */
export const UNEXEMPTED_RULES = {
  v6: [],
  v7: ['type-moved-to-internals'],
} as const satisfies Record<Major, readonly Rule[]>

/**
 * The rules a major checks against the other major's branch, read through git. They depend on
 * both branches, so a pull request only reports them and the release check enforces them: see
 * `crossBranchFindings`.
 */
export const CROSS_BRANCH_RULES = {
  v6: ['missing-on-v6', 'missing-on-v7', 'missing-deprecation', 'tag-demoted'],
  v7: ['missing-on-v7', 'moved-type', 'missing-on-v6', 'tag-demoted'],
} as const satisfies Record<Major, readonly (Rule | V6Rule)[]>

/**
 * Every rule whose violations the baseline of a major may list: the ones that read no other branch,
 * except `UNEXEMPTED_RULES`.
 */
export function baselineRules(major: Major): string[] {
  return [...SHARED_RULES, ...MAJOR_RULES[major]]
}

interface BuiltEntry {
  readonly file: SourceFile
  readonly exports: readonly ExportInfo[]
  /** The built JavaScript, relative to `packages/sanity`. */
  readonly js: string
  /** The names the built JavaScript exports at runtime. */
  readonly runtime: ReadonlySet<string>
}

export interface BuiltPackage {
  readonly entries: ReadonlyMap<string, BuiltEntry>
  /** Reads a file of `packages/sanity`, or returns `null` when it does not exist. */
  readonly read: (file: string) => string | null
}

/** The rule set's findings, after the allow list, and the allow-listed names it no longer needs. */
export interface RuleSetResult {
  readonly findings: readonly Finding[]
  readonly staleAllowListNames: readonly string[]
}

function readFrom(root: string): (file: string) => string | null {
  return (file) => {
    try {
      return fs.readFileSync(path.join(root, file), 'utf8')
    } catch {
      return null
    }
  }
}

export function readBaseline(): Baseline {
  const text = readFrom(REPO_ROOT)(BASELINE_PATH)
  return text === null ? {} : JSON.parse(text)
}

/** The internals contract, or `null` before the v6 release freezes it. */
export function readContract(): InternalsContract | null {
  const text = readFrom(REPO_ROOT)(CONTRACT_PATH)
  return text === null ? null : JSON.parse(text)
}

/** How this branch's copy of the internals contract compares with the other major's, read through git. */
export function contractStatus(): ContractStatus {
  const there = gitReader(REPO_ROOT, BRANCH_REFS.other)(CONTRACT_PATH)
  return compareContracts(readContract(), there === null ? null : JSON.parse(there))
}

/**
 * What the build's internals entries export, tombstones left out, with each name's kind at
 * runtime: a value when the built JavaScript exports it, a type when it does not, and the
 * declared kind when only a package star export could provide it.
 */
export function internalsSurface(built: BuiltPackage): InternalsSurface {
  return new Map(
    [...built.entries]
      .filter(([entry]) => isInternalsEntry(entry))
      .map(([entry, {exports, runtime}]) => [
        entry,
        new Map(
          exports
            .filter(({tombstone}) => !tombstone)
            .map(({name, kind}) => {
              const atRuntime = hasAtRuntime(runtime, name)
              return [name, atRuntime === undefined ? kind : atRuntime ? 'value' : 'type']
            }),
        ),
      ]),
  )
}

function contractViolations(built: BuiltPackage, mode: 'exactly' | 'at-least'): Violation[] {
  const contract = readContract()
  return contract ? findContractViolations(contract, internalsSurface(built), mode) : []
}

/** The built `.d.ts` and `.js` of every entry with a declaration file. */
export function readBuiltPackage(): BuiltPackage {
  const read = readFrom(SANITY_DIR)
  const project = new Project({skipAddingFilesFromTsConfig: true})
  const entries = new Map<string, BuiltEntry>()
  for (const {entry, dts} of readPackageEntries(JSON.parse(read('package.json')!))) {
    if (!dts) continue
    const dtsPath = path.join(SANITY_DIR, dts)
    if (!fs.existsSync(dtsPath)) throw new Error(`${dtsPath} is missing. Build sanity first.`)
    const file = project.addSourceFileAtPath(dtsPath)
    const js = path.normalize(dts.replace(/\.d\.ts$/, '.js'))
    entries.set(entry, {
      file,
      exports: collectExports(file),
      js,
      runtime: readRuntimeExportNames(read, js),
    })
  }
  return {entries, read}
}

const fromViolation = (violation: Violation): Finding => ({
  rule: violation.rule,
  entry: violation.entry,
  name: violation.name,
  message: formatViolation(violation),
})

const fromV6Violation = (violation: V6Violation): Finding => ({
  rule: violation.rule,
  entry: violation.entry,
  name: violation.name,
  message: formatV6Violation(violation),
})

function staleNames(violations: readonly Violation[], rules: readonly Rule[]): string[] {
  const {internalOnPublicEntries, publicOnInternalEntries, runtimeDuplicates, duplicates} =
    EXPORT_RULES_ALLOW_LIST
  const entries = new Set([
    ...Object.keys(internalOnPublicEntries),
    ...Object.keys(publicOnInternalEntries),
    ...Object.keys(runtimeDuplicates),
    ...Object.keys(duplicates),
  ])
  return [
    ...[...entries].flatMap((entry) =>
      staleAllowListNames(entry, violations, EXPORT_RULES_ALLOW_LIST, rules),
    ),
    ...typeOnlyAllowListNames(violations, EXPORT_RULES_ALLOW_LIST),
  ]
}

function ruleSet(violations: readonly Violation[], allowListRules: readonly Rule[]): RuleSetResult {
  return {
    findings: unallowedViolations(violations, EXPORT_RULES_ALLOW_LIST).map(fromViolation),
    staleAllowListNames: staleNames(violations, allowListRules),
  }
}

/**
 * The rules every major applies to each entry: the tag rules on the build, and, read from this
 * branch's source barrels, where the names of the internals subpaths with a source folder are
 * declared. v6 applies no tag rule to a type-only export.
 */
export function sharedFindings(built: BuiltPackage, major: Major = MAJOR): RuleSetResult {
  const v6InternalTypes = readV6InternalTypes()
  return ruleSet(
    [
      ...[...built.entries].flatMap(([entry, {exports, runtime}]) =>
        findViolations(entry, classOf(entry), exports, {
          major,
          isTypeOnly: (info) => isTypeOnlyExport(runtime, info),
          v6InternalTypes: v6InternalTypes.get(entry),
        }),
      ),
      ...findNamesOutsideFolder(readSourceOrigins(readFrom(REPO_ROOT), isInternalsEntry)),
    ],
    ['internal-on-public', 'public-on-internal'],
  )
}

/**
 * The v7 rules: no runtime duplicates of the internals, at least the internals contract, and no
 * type-only export of the internals that a public entry has a tombstone for.
 */
export function v7Findings(built: BuiltPackage): RuleSetResult {
  const runtime = new Map([...built.entries].map(([entry, {runtime}]) => [entry, runtime]))
  const names = (keep: (info: ExportInfo, runtime: ReadonlySet<string>) => boolean) =>
    new Map(
      [...built.entries].map(([entry, {exports, runtime}]) => [
        entry,
        new Set(exports.filter((info) => keep(info, runtime)).map(({name}) => name)),
      ]),
    )
  return ruleSet(
    [
      ...findRuntimeDuplicates(runtime),
      ...contractViolations(built, 'at-least'),
      ...findTypesMovedToInternals(
        names((info, runtime) => !info.tombstone && isTypeOnlyExport(runtime, info)),
        names((info) => info.tombstone),
      ),
    ],
    ['runtime-duplicate'],
  )
}

/**
 * The v6 rules: duplicate exports, exactly the internals contract, and the rules of `v6.ts`. A
 * public export may not be removed relative to `ownRef`, the tip of this branch, read through git,
 * when the newest published `sanity` of this major exports it from the same entry.
 */
export function v6Findings(built: BuiltPackage, ownRef: string): RuleSetResult {
  const exportsByEntry = new Map([...built.entries].map(([entry, {exports}]) => [entry, exports]))
  const isPublic = (entry: string) => classOf(entry) === 'public'
  const duplicates = ruleSet(
    [
      ...findDuplicates(exportsByEntry, (entry, info) =>
        isTypeOnlyExport(built.entries.get(entry)!.runtime, info),
      ),
      ...contractViolations(built, 'exactly'),
    ],
    ['duplicate'],
  )
  const published = newestPublishedVersion(
    Number.parseInt(
      (JSON.parse(readFrom(SANITY_DIR)('package.json')!) as {version: string}).version,
      10,
    ),
  )
  const v6Violations = [
    ...findRemovedPublicExports(
      readSourceSurface(gitReader(REPO_ROOT, ownRef), isPublic),
      readSourceSurface(readFrom(REPO_ROOT), isPublic),
      {version: published, surface: readPublishedSurface(published)},
    ),
    ...findDifferentTypeImplementations(built.entries),
    ...findDifferentRuntimeImplementations(
      built.read,
      new Map(
        [...built.entries].map(([entry, {js, runtime}]) => [entry, {js, runtimeNames: runtime}]),
      ),
    ),
  ]
  return {
    findings: [...duplicates.findings, ...v6Violations.map(fromV6Violation)],
    staleAllowListNames: duplicates.staleAllowListNames,
  }
}

/**
 * This build's names by entry with each name's kind. v7 reads the kind from the built JavaScript
 * and leaves its tombstones out; v6 reads it from the `.d.ts`.
 */
function ownKinds(built: BuiltPackage, major: Major): Map<string, Map<string, Kind>> {
  const kindOf = (runtime: ReadonlySet<string>, name: string, declared: Kind): Kind => {
    if (major === 'v6') return declared
    const atRuntime = hasAtRuntime(runtime, name)
    return atRuntime === undefined ? declared : atRuntime ? 'value' : 'type'
  }
  return new Map(
    [...built.entries].map(([entry, {exports, runtime}]) => [
      entry,
      new Map(
        exports
          .filter(({tombstone}) => major === 'v6' || !tombstone)
          .map(({name, kind}) => [name, kindOf(runtime, name, kind)]),
      ),
    ]),
  )
}

/** The release level of every name of this build that `packages/sanity` declares, tombstones left out. */
function ownReleaseLevels(built: BuiltPackage): ReleaseLevels {
  return new Map(
    [...built.entries].map(([entry, {exports}]) => [
      entry,
      new Map(
        exports
          .filter(({own, tombstone}) => own && !tombstone)
          .map(({name, declarationTags}) => [name, releaseLevel(declarationTags)]),
      ),
    ]),
  )
}

/**
 * The rules that compare this build with the other major's branch, read through `otherRef`. v7
 * keeps its tombstones inline in its source barrels, so v6 reads it without them.
 */
export function crossBranchFindings(
  built: BuiltPackage,
  major: Major,
  otherRef: string,
): RuleSetResult {
  const own = ownKinds(built, major)
  const otherRead = gitReader(REPO_ROOT, otherRef)
  if (major === 'v6') {
    const v7Read = withoutTombstoneBlocks(otherRead)
    const v7 = readSourceKinds(v7Read, () => true)
    const v6Runtime = new Map([...built.entries].map(([entry, {runtime}]) => [entry, runtime]))
    const exportsByEntry = new Map([...built.entries].map(([entry, {exports}]) => [entry, exports]))
    const v6Origins = readSourceOrigins(readFrom(REPO_ROOT), (entry) => classOf(entry) === 'public')
    let deprecations: Deprecations | undefined
    let v7Files: string[] | undefined
    let v6Declarations: ReturnType<typeof readTypeDeclarations> | undefined
    const keptOnV7 = (entry: string, info: ExportInfo) => {
      const runtime = built.entries.get(entry)?.runtime
      if (!isPublicEntry(entry) || !runtime || !isTypeOnlyExport(runtime, info)) return false
      deprecations ??= readPublishedDeprecations()
      v7Files ??= sourceFiles(REPO_ROOT, otherRef)
      v6Declarations ??= readTypeDeclarations(readFrom(REPO_ROOT), isPublicEntry)
      return !typeOnlyRemovalReason(entry, info.name, v6Declarations(entry, info.name), {
        read: v7Read,
        files: v7Files,
        deprecations,
      })
    }
    return {
      findings: [
        ...unallowedViolations(
          [
            ...findSharedPathsMissingOnV6(v7, own, v6Runtime),
            ...findInternalsMissingOnV7(namesOf(own), namesOf(v7)),
            ...findTagDemotions(
              ownReleaseLevels(built),
              readSourceReleaseLevels(v7Read, () => true),
            ),
          ],
          EXPORT_RULES_ALLOW_LIST,
        ).map(fromViolation),
        ...findMissingDeprecations(exportsByEntry, namesOf(v7), {
          v6Origins,
          v7Origins: readSourceOrigins(v7Read, () => true),
          messages: readTombstoneMessages(otherRead),
          keptOnV7,
        }).map(fromV6Violation),
      ],
      staleAllowListNames: [],
    }
  }
  const v6 = readSourceKinds(otherRead, () => true)
  const v7 = namesOf(own)
  const v7Types = new Map(
    [...own]
      .filter(([entry]) => isInternalsEntry(entry))
      .map(([entry, kinds]) => [
        entry,
        new Set([...kinds].filter(([, kind]) => kind === 'type').map(([name]) => name)),
      ]),
  )
  const violations = [
    ...findInternalsMissingOnV7(namesOf(v6), v7),
    ...findMovedTypes(v7Types, namesOf(v6), v7),
    ...findSharedPathsMissingOnV6(own, v6),
    ...findTagDemotions(
      readSourceReleaseLevels(otherRead, () => true),
      ownReleaseLevels(built),
    ),
  ]
  return ruleSet(violations, [])
}

/** The shared rules and the major's own, which the baseline covers. */
export function branchFindings(
  built: BuiltPackage,
  major: Major,
  ownRef: string,
): {shared: RuleSetResult; major: RuleSetResult} {
  return {
    shared: sharedFindings(built, major),
    major: major === 'v6' ? v6Findings(built, ownRef) : v7Findings(built),
  }
}
