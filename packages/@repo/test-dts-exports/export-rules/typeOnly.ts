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

import {Node, Project, ts} from 'ts-morph'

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

const MODULE_SUFFIXES = ['.ts', '.tsx', '/index.ts', '/index.tsx']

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

/** The printed top-level declarations of `name` in a module of a branch. */
export function declarationTexts(
  read: (repoPath: string) => string | null,
  file: string,
  name: string,
): string[] {
  const text = read(file)
  return text === null ? [] : declarationsIn(file, text, name)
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
  read: (repoPath: string) => string | null,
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

/**
 * Whether a module of a branch, read through `read`, declares `name` at its top level, or exports
 * it from a module that does. A name another package exports counts as declared.
 */
function declares(
  read: (repoPath: string) => string | null,
  file: string,
  name: string,
  seen: Set<string> = new Set(),
): boolean {
  if (seen.has(`${file} ${name}`)) return false
  seen.add(`${file} ${name}`)
  const text = read(file)
  if (text === null) return false
  const statements = ts.createSourceFile(file, text, ts.ScriptTarget.Latest).statements
  const from = (specifier: ts.Expression | undefined, target: string): boolean => {
    if (!specifier || !ts.isStringLiteral(specifier)) return false
    if (!specifier.text.startsWith('.')) return true
    const base = path.posix.join(path.posix.dirname(file), specifier.text)
    const candidates = /\.tsx?$/.test(base)
      ? [base]
      : MODULE_SUFFIXES.map((suffix) => base + suffix)
    return candidates.some((candidate) => declares(read, candidate, target, seen))
  }
  const local = (target: string): boolean =>
    statements.some((statement) => {
      if (ts.isImportDeclaration(statement)) {
        const bindings = statement.importClause?.namedBindings
        const imported =
          bindings && ts.isNamedImports(bindings)
            ? bindings.elements.find((element) => element.name.text === target)
            : undefined
        return imported
          ? from(statement.moduleSpecifier, imported.propertyName?.text ?? target)
          : false
      }
      return isDeclarationOf(statement, target)
    })
  return (
    local(name) ||
    statements.some((statement) => {
      if (!ts.isExportDeclaration(statement)) return false
      const clause = statement.exportClause
      if (!clause) return from(statement.moduleSpecifier, name)
      if (!ts.isNamedExports(clause)) return false
      const element = clause.elements.find((candidate) => candidate.name.text === name)
      if (!element) return false
      const target = element.propertyName?.text ?? name
      return statement.moduleSpecifier ? from(statement.moduleSpecifier, target) : local(target)
    })
  )
}

/**
 * Why v7 may remove a type-only export of a v6 public entry, or `null` when it must keep it.
 * `declaration` is the module, name and printed text (`declarationTexts`) v6 declares it with,
 * `null` when another package does. Its declaration is gone when v7 neither declares nor exports
 * the name from that module and no module of `v7.files` has the same declaration.
 */
export function typeOnlyRemovalReason(
  entry: string,
  name: string,
  declaration: {file: string; name: string; texts: readonly string[]} | null,
  v7: {
    read: (repoPath: string) => string | null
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
  fs.rmSync(targetDir, {recursive: true, force: true})
  fs.mkdirSync(path.dirname(targetDir), {recursive: true})
  fs.renameSync(partialDir, targetDir)
}

/**
 * The `@deprecated` text of every export of every public entry of a published `sanity`, on the
 * export or on the declaration it resolves to. Downloads that version once, with the packages it
 * is released together with, so names it re-exports from them resolve to their declarations.
 */
export function readPublishedDeprecations(version: string = DEPRECATED_BY): Deprecations {
  const packageDir = path.join(CACHE_DIR, version, 'package')
  if (!fs.existsSync(path.join(packageDir, 'package.json'))) unpack(`sanity@${version}`, packageDir)
  const manifest = JSON.parse(fs.readFileSync(path.join(packageDir, 'package.json'), 'utf8')) as {
    dependencies?: Record<string, string>
    exports: Record<string, string | {default?: string}>
  }
  for (const [dependency, range] of Object.entries(manifest.dependencies ?? {})) {
    if (!range.startsWith(version)) continue
    const dependencyDir = path.join(packageDir, 'node_modules', dependency)
    if (!fs.existsSync(path.join(dependencyDir, 'package.json'))) {
      unpack(`${dependency}@${version}`, dependencyDir)
    }
  }
  const project = new Project({skipAddingFilesFromTsConfig: true})
  const deprecations = new Map<string, Map<string, string>>()
  for (const [subpath, target] of Object.entries(manifest.exports)) {
    const entry = subpath === '.' ? 'sanity' : `sanity/${subpath.slice(2)}`
    const js = typeof target === 'string' ? target : target.default
    if (!isPublicEntry(entry) || !js || !/\.(m|c)?js$/.test(js)) continue
    const dts = path.join(packageDir, js.replace(/\.(m|c)?js$/, '.d.ts'))
    if (!fs.existsSync(dts)) continue
    const names = new Map<string, string>()
    for (const symbol of project.addSourceFileAtPath(dts).getExportSymbols()) {
      let current = symbol
      for (let depth = 0; depth < 100; depth++) {
        const text = current
          .getDeclarations()
          .map(deprecatedText)
          .find((found) => found !== null)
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

function deprecatedText(node: Node): string | null {
  const host = Node.isVariableDeclaration(node) ? (node.getVariableStatement() ?? node) : node
  const tag = ts
    .getJSDocTags(host.compilerNode)
    .find((jsDoc) => jsDoc.tagName.text === 'deprecated')
  return tag ? (ts.getTextOfJSDocComment(tag.comment) ?? '').replace(/\s+/g, ' ').trim() : null
}
