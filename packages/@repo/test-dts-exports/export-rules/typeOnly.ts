/**
 * The rule on type-only exports (2 Dec), shared by both majors: a type-only export of a public
 * entry (one without a leading underscore) on v6 stays at that entry on v7, unless v7 may remove
 * it. v7 may remove it when `typeOnlyRemovalAllowList.ts` records the decision, when its declaration
 * is gone from v7 source (with the repo's knip setup, the only way knip calls such a type unused),
 * or when published `sanity@6.25.0` already marks it `@deprecated`. A move to another entry is a
 * removal from the v6 entry. v6 writes no deprecation for a type v7 keeps, and v7's check restores
 * every type it may not remove.
 */
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {Node, Project, type SourceFile, ts} from 'ts-morph'

import {moduleExports, OPAQUE_STAR, readSourceDeclarations, type Surface} from './engine'
import {TYPE_ONLY_REMOVALS} from './typeOnlyRemovalAllowList'

/** The release whose `@deprecated` tags let v7 remove a type. */
const DEPRECATED_BY = '6.25.0'

export type TypeOnlyRemovalReason = 'allow-list' | 'declaration-gone' | 'deprecated'

export const isPublicEntry = (entry: string): boolean =>
  entry === 'sanity' || !entry.startsWith('sanity/_')

/** Every `entry name` the allow list names. */
const ALLOW_LISTED: ReadonlySet<string> = new Set(
  TYPE_ONLY_REMOVALS.flatMap(({entries}) =>
    Object.entries(entries).flatMap(([entry, names]) => names.map((name) => `${entry} ${name}`)),
  ),
)

function isDeclarationOf(statement: ts.Statement, name: string): boolean {
  return ts.isVariableStatement(statement)
    ? statement.declarationList.declarations.some(
        (declaration) => ts.isIdentifier(declaration.name) && declaration.name.text === name,
      )
    : (statement as {name?: ts.Identifier}).name?.text === name
}

const printer = ts.createPrinter({removeComments: true})

/**
 * The top-level declarations of `name` in a module's text, printed without comments, formatting
 * or `export`, so that two copies of one declaration compare equal.
 */
function declarationsIn(file: string, text: string, name: string): string[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest)
  return source.statements
    .filter((statement) => isDeclarationOf(statement, name))
    .map((statement) =>
      printer
        .printNode(ts.EmitHint.Unspecified, statement, source)
        .replace(/^(export\s+)?(declare\s+)?/, ''),
    )
}

type Read = (repoPath: string) => string | null

/** The module, name and printed text (`declarationsIn`) a v6 type is declared with. */
interface TypeDeclaration {
  file: string
  name: string
  texts: readonly string[]
}

/**
 * The declaration of each name the entries `include` takes export, through their re-exports and
 * renames, as the source barrels read it; `null` when another package declares it. Both majors'
 * callers of `typeOnlyRemovalReason` look the v6 declaration up here.
 */
export function readTypeDeclarations(
  read: Read,
  include: (entry: string) => boolean,
): (entry: string, name: string) => TypeDeclaration | null {
  const origins = readSourceDeclarations(read, include)
  return (entry, name) => {
    const origin = origins.get(entry)?.get(name)
    if (!origin || origin.name === '*') return null
    const text = read(origin.path)
    return {
      file: origin.path,
      name: origin.name,
      texts: text === null ? [] : declarationsIn(origin.path, text, origin.name),
    }
  }
}

/** The TypeScript sources of a branch's packages, without tests, fixtures and `.d.ts` files. */
export function sourceFiles(repoRoot: string, ref: string): string[] {
  return execFileSync('git', ['-C', repoRoot, 'ls-tree', '-r', '--name-only', ref, 'packages'], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
    .split('\n')
    .filter(
      (file) =>
        /\/src\/.+\.tsx?$/.test(file) &&
        !/\.d\.ts$|\.test\.tsx?$|\/__tests__\/|\/__fixtures__\/|\/fixtures\//.test(file),
    )
}

/** Whether any of `files` declares `name` exactly as one of `texts` does. */
function declaredAnywhere(
  read: Read,
  files: readonly string[],
  name: string,
  texts: readonly string[],
): boolean {
  return files.some((file) => {
    const text = read(file)
    return (
      text !== null &&
      text.includes(name) &&
      declarationsIn(file, text, name).some((declaration) => texts.includes(declaration))
    )
  })
}

const exportsByRead = new WeakMap<Read, (path: string) => ReadonlyMap<string, unknown>>()

/**
 * Whether a module of a branch declares `name` at its top level or exports it, resolved like the
 * source barrels. A name another package exports counts as declared.
 */
function declares(read: Read, file: string, name: string): boolean {
  const text = read(file)
  if (text === null) return false
  let exportsOf = exportsByRead.get(read)
  if (!exportsOf) {
    exportsOf = moduleExports(read)
    exportsByRead.set(read, exportsOf)
  }
  const exported = exportsOf(file)
  return (
    exported.has(name) || exported.has(OPAQUE_STAR) || declarationsIn(file, text, name).length > 0
  )
}

/**
 * Why v7 may remove a type-only export of a v6 public entry, or `null` when it must keep it.
 * `declaration` comes from `readTypeDeclarations` on v6. Its declaration is gone when v7 neither
 * declares nor exports the name from that module and no module of `v7.files` has the same
 * declaration.
 */
export function typeOnlyRemovalReason(
  entry: string,
  name: string,
  declaration: TypeDeclaration | null,
  v7: {
    read: Read
    files: readonly string[]
    deprecations: Deprecations
  },
): TypeOnlyRemovalReason | null {
  if (ALLOW_LISTED.has(`${entry} ${name}`)) return 'allow-list'
  if (
    declaration &&
    !declares(v7.read, declaration.file, declaration.name) &&
    !declaredAnywhere(v7.read, v7.files, declaration.name, declaration.texts)
  ) {
    return 'declaration-gone'
  }
  if (v7.deprecations.get(entry)?.has(name)) return 'deprecated'
  return null
}

/** `@deprecated` texts by public entry and name. */
export type Deprecations = ReadonlyMap<string, ReadonlyMap<string, string>>

const CACHE_DIR = path.join(
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..'),
  'packages/sanity/node_modules/.cache/sanity-baseline',
)

function unpack(spec: string, targetDir: string): void {
  const partialDir = `${targetDir}.partial`
  fs.rmSync(partialDir, {recursive: true, force: true})
  fs.mkdirSync(partialDir, {recursive: true})
  try {
    const tarball = execFileSync(
      'npm',
      ['pack', spec, '--silent', '--pack-destination', partialDir],
      {
        encoding: 'utf8',
      },
    ).trim()
    execFileSync('tar', [
      '-xzf',
      path.join(partialDir, tarball),
      '-C',
      partialDir,
      '--strip-components=1',
    ])
    fs.rmSync(path.join(partialDir, tarball))
  } catch (error) {
    fs.rmSync(partialDir, {recursive: true, force: true})
    throw error
  }
  fs.rmSync(targetDir, {recursive: true, force: true})
  fs.mkdirSync(path.dirname(targetDir), {recursive: true})
  fs.renameSync(partialDir, targetDir)
}

/**
 * The `.d.ts` of every public entry of a published `sanity`, by entry. Downloads that version once,
 * with the packages it is released together with, so names it re-exports from them resolve to
 * their declarations. Throws when the registry cannot provide it.
 */
function readPublishedEntries(version: string): Map<string, SourceFile> {
  const packageDir = path.join(CACHE_DIR, version, 'package')
  if (!fs.existsSync(path.join(packageDir, 'package.json'))) unpack(`sanity@${version}`, packageDir)
  const manifest = JSON.parse(fs.readFileSync(path.join(packageDir, 'package.json'), 'utf8')) as {
    dependencies?: Record<string, string>
  }
  for (const [dependency, range] of Object.entries(manifest.dependencies ?? {})) {
    if (!range.startsWith(version)) continue
    const dependencyDir = path.join(packageDir, 'node_modules', dependency)
    if (!fs.existsSync(path.join(dependencyDir, 'package.json'))) {
      unpack(`${dependency}@${version}`, dependencyDir)
    }
  }
  return readPackageEntries(packageDir)
}

/**
 * The `.d.ts` of every public entry of the `sanity` package in `packageDir`, by entry, read next to
 * the JavaScript its `exports` point to. A local `packages/sanity` has them once it is built.
 */
function readPackageEntries(packageDir: string): Map<string, SourceFile> {
  const manifest = JSON.parse(fs.readFileSync(path.join(packageDir, 'package.json'), 'utf8')) as {
    exports: Record<string, string | {default?: string}>
  }
  const project = new Project({skipAddingFilesFromTsConfig: true})
  const entries = new Map<string, SourceFile>()
  for (const [subpath, target] of Object.entries(manifest.exports)) {
    const entry = subpath === '.' ? 'sanity' : `sanity/${subpath.slice(2)}`
    const js = typeof target === 'string' ? target : target.default
    if (!isPublicEntry(entry) || !js || !/\.(m|c)?js$/.test(js)) continue
    const dts = path.join(packageDir, js.replace(/\.(m|c)?js$/, '.d.ts'))
    if (fs.existsSync(dts)) entries.set(entry, project.addSourceFileAtPath(dts))
  }
  return entries
}

/**
 * The `@deprecated` text of every export of every public entry of a published `sanity`, on the
 * export or on the declaration it resolves to. A function is deprecated only when every overload
 * is: deprecating one signature (`useClient()` without an API version) leaves the name in use.
 */
export function readPublishedDeprecations(version: string = DEPRECATED_BY): Deprecations {
  return deprecationsOf(readPublishedEntries(version))
}

/**
 * The `@deprecated` text of every export of every public entry of the `sanity` package in
 * `packageDir`, as `readPublishedDeprecations` reads it. An entry without a `.d.ts` is left out.
 */
export function readPackageDeprecations(packageDir: string): Deprecations {
  return deprecationsOf(readPackageEntries(packageDir))
}

function deprecationsOf(entries: Map<string, SourceFile>): Deprecations {
  const deprecations = new Map<string, Map<string, string>>()
  for (const [entry, file] of entries) {
    const names = new Map<string, string>()
    for (const symbol of file.getExportSymbols()) {
      let current = symbol
      for (let depth = 0; depth < 100; depth++) {
        const declarations = current.getDeclarations()
        const overloads = declarations.filter((declaration) =>
          Node.isFunctionDeclaration(declaration),
        )
        if (overloads.length > 1 && overloads.some((overload) => deprecatedText(overload) === null))
          break
        const text = declarations.map(deprecatedText).find((found) => found !== null)
        if (text !== undefined && text !== null) {
          names.set(symbol.getName(), text)
          break
        }
        const next = current.isAlias() ? current.getImmediatelyAliasedSymbol() : undefined
        if (!next) break
        current = next
      }
    }
    deprecations.set(entry, names)
  }
  return deprecations
}

const STABLE_VERSION = /^(\d+)\.(\d+)\.(\d+)$/

/** The newest stable (no prerelease tag) version of `major` in `versions`, if there is one. */
export function newestStableVersionOfMajor(
  versions: readonly string[],
  major: number,
): string | undefined {
  const [minor, patch] = [1, 2]
  const parts = (version: string) => STABLE_VERSION.exec(version)!.slice(1).map(Number)
  return versions
    .filter((version) => STABLE_VERSION.test(version) && parts(version)[0] === major)
    .toSorted((a, b) => parts(a)[minor] - parts(b)[minor] || parts(a)[patch] - parts(b)[patch])
    .at(-1)
}

/**
 * The newest stable `sanity` in `major` the registry has published. Not the `latest` tag, which
 * moves to the next major when that ships while this branch keeps releasing this one. Throws when
 * the registry cannot answer or has no such version.
 */
export function newestPublishedVersion(major: number): string {
  const versions: unknown = JSON.parse(
    execFileSync('npm', ['view', 'sanity', 'versions', '--json', '--silent'], {encoding: 'utf8'}),
  )
  const newest = newestStableVersionOfMajor(
    Array.isArray(versions) ? versions.map(String) : [String(versions)],
    major,
  )
  if (!newest) throw new Error(`\`npm view sanity versions\` has no stable ${major}.x release`)
  return newest
}

/** The names every public entry of a published `sanity` exports. Throws when it cannot read them. */
export function readPublishedSurface(version: string): Surface {
  const surface = new Map<string, Set<string>>()
  for (const [entry, file] of readPublishedEntries(version)) {
    surface.set(entry, new Set(file.getExportSymbols().map((symbol) => symbol.getName())))
  }
  if (!surface.get('sanity')?.size) {
    throw new Error(
      `Could not read the exports of the \`sanity\` entry of published sanity@${version}`,
    )
  }
  return surface
}

function deprecatedText(node: Node): string | null {
  const host = Node.isVariableDeclaration(node) ? (node.getVariableStatement() ?? node) : node
  const tag = ts
    .getJSDocTags(host.compilerNode)
    .find((jsDoc) => jsDoc.tagName.text === 'deprecated')
  return tag ? (ts.getTextOfJSDocComment(tag.comment) ?? '').replace(/\s+/g, ' ').trim() : null
}
