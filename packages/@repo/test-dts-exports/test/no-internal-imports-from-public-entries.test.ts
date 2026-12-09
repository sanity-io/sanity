/**
 * Code in this repository must not import `@internal` symbols from the public `sanity`,
 * `sanity/structure`, `sanity/router`, `sanity/presentation` and `sanity/i18n` entries. Inside
 * `packages/sanity` they are imported relatively from the module that declares them; everywhere
 * else (`@sanity/vision`, the dev, example and perf studios, the e2e suite, the test harnesses)
 * they are imported from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver` or
 * its `/structure`, `/router` and `/presentation` subpaths.
 *
 * `sanity` and `sanity/i18n` still export `@internal` types (`internal-exports.test.ts`). Nothing at build
 * time keeps the repo's own code off them, so this test does, keeping the boundary visible to
 * plugin authors reading the source. A name counts when the built `.d.ts` of the public entry tags
 * it `@internal` *and* the internals entry or one of its subpaths exports it.
 *
 * Inside `packages/sanity`, the areas the internals entry re-exports (`src/core`, `src/structure`,
 * `src/router`, `src/presentation`) must not import the entry either: that is an import cycle,
 * and a lazily loaded module that imports it drags the whole barrel in with it.
 *
 * A studio loads `…/lazy` and `…/structure` only after sign-in, so nothing a `sanity.config.ts(x)`
 * in the dev, example, perf or e2e studios evaluates up front may import them at runtime; the
 * modules this branch still has to fix are listed in `preSignInBaseline.ts`. On v6, such a module
 * may take an `@internal` name that only those two paths export from the public entry that still
 * carries it, the one path to it that is allowed before sign-in.
 *
 * Covered forms: named imports; namespace imports (`import * as S from 'sanity'` followed by
 * `S.name` in value or type position); dynamic imports of an entry, directly or through a
 * module-scope `const load = () => import('sanity')` alias, when the module is destructured
 * (`const {name} = await load()`), accessed (`(await import('sanity')).name`) or handed to
 * `.then((m) => m.name)` / `.then(({name}) => …)`. Other ways of reaching the module object are
 * not analysed, so do not introduce them for these entries.
 */
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {type ExportedDeclarations, Node, Project} from 'ts-morph'
import ts from 'typescript'
import {beforeAll, describe, expect, test} from 'vitest'

import {INTERNALS_ENTRY, isInternalsEntry, readPackageEntries} from '../export-rules/engine'
import {MAJOR} from '../export-rules/entries'
import {PRE_SIGN_IN_BASELINE} from './preSignInBaseline'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '../../../..')
const sanityLibDir = path.join(repoRoot, 'packages/sanity/lib')

const PUBLIC_ENTRIES: Record<string, string> = {
  'sanity': 'index.d.ts',
  'sanity/structure': 'structure.d.ts',
  'sanity/router': 'router.d.ts',
  'sanity/presentation': 'presentation.d.ts',
  'sanity/i18n': 'i18n.d.ts',
}

const SCANNED_DIRS = [
  'packages/sanity/src',
  'packages/sanity/test',
  'packages/@sanity/vision/src',
  'dev',
  'examples',
  'perf',
  'e2e',
]

/** Where the studios whose `sanity.config.ts(x)` decides what loads before sign-in live. */
const STUDIO_DIRS = ['dev', 'examples', 'perf', 'e2e']

/**
 * Internals paths a studio loads only after sign-in. Their headers say so: a module that a studio
 * config evaluates up front would make every studio download them before the login screen.
 */
const AFTER_SIGN_IN_PATHS = [`${INTERNALS_ENTRY}/lazy`, `${INTERNALS_ENTRY}/structure`]

const SKIPPED_DIRS = new Set(['node_modules', 'lib', 'dist', '.sanity', 'storybook-static'])
const SOURCE_FILE = /\.(ts|tsx|mts|cts|js|jsx|mjs)$/

/** Reading and scanning every file in `SCANNED_DIRS` takes several seconds on a CI runner. */
const SCAN_TIMEOUT = 60_000

/** Binding the built `.d.ts` files and the chunks they import takes seconds on a CI runner. */
const DTS_PARSE_TIMEOUT = 60_000

function isInternal(declaration: ExportedDeclarations): boolean {
  const docs = Node.isVariableDeclaration(declaration)
    ? (declaration.getVariableStatement()?.getJsDocs() ?? [])
    : Node.isJSDocable(declaration)
      ? declaration.getJsDocs()
      : []
  return docs.some((doc) => doc.getTags().some((tag) => tag.getTagName() === 'internal'))
}

function internalNamesOf(dtsFile: string, onInternalsEntry: Set<string>): Set<string> {
  const project = new Project({skipAddingFilesFromTsConfig: true})
  const sourceFile = project.addSourceFileAtPath(path.join(sanityLibDir, dtsFile))
  const names = new Set<string>()
  for (const [name, declarations] of sourceFile.getExportedDeclarations()) {
    if (!onInternalsEntry.has(name)) continue
    const own = declarations.filter((declaration) =>
      declaration.getSourceFile().getFilePath().startsWith(sanityLibDir),
    )
    if (own.length > 0 && own.some(isInternal)) names.add(name)
  }
  return names
}

/** The built `.d.ts` of the internals entry and of each of its subpaths, from the package manifest. */
function internalsEntryDtsFiles(): {entry: string; file: string}[] {
  const manifest = JSON.parse(fs.readFileSync(path.join(sanityLibDir, '../package.json'), 'utf8'))
  return readPackageEntries(manifest)
    .filter(({entry, dts}) => isInternalsEntry(entry) && dts !== null)
    .map(({entry, dts}) => ({entry, file: path.join(sanityLibDir, '..', dts!)}))
}

/** Every name the internals entry or any of its subpaths exports. */
function internalsEntryNames(): Set<string> {
  const project = new Project({skipAddingFilesFromTsConfig: true})
  return new Set(
    internalsEntryDtsFiles().flatMap(({file}) => [
      ...project.addSourceFileAtPath(file).getExportedDeclarations().keys(),
    ]),
  )
}

/** Names that only the internals paths a studio loads after sign-in export. */
function afterSignInOnlyNames(): Set<string> {
  const project = new Project({skipAddingFilesFromTsConfig: true})
  const afterSignIn = new Set<string>()
  const elsewhere = new Set<string>()
  for (const {entry, file} of internalsEntryDtsFiles()) {
    const names = AFTER_SIGN_IN_PATHS.includes(entry) ? afterSignIn : elsewhere
    for (const name of project.addSourceFileAtPath(file).getExportedDeclarations().keys()) {
      names.add(name)
    }
  }
  return new Set([...afterSignIn].filter((name) => !elsewhere.has(name)))
}

function* walk(dir: string): Generator<string> {
  if (!fs.existsSync(dir)) return
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRS.has(entry.name)) yield* walk(full)
    } else if (SOURCE_FILE.test(entry.name) && !entry.name.endsWith('.d.ts')) {
      yield full
    }
  }
}

type Hit = {specifier: string; names: string[]}

/** Climbs out of `await`, parentheses, `as` casts and `!` so the parent is the real consumer. */
function consumerOf(node: ts.Node): ts.Node {
  let current = node
  while (
    ts.isAwaitExpression(current.parent) ||
    ts.isParenthesizedExpression(current.parent) ||
    ts.isAsExpression(current.parent) ||
    ts.isNonNullExpression(current.parent)
  ) {
    current = current.parent
  }
  return current
}

function bindingNames(pattern: ts.ObjectBindingPattern): string[] {
  return pattern.elements.flatMap((element) => {
    const name = element.propertyName ?? element.name
    return ts.isIdentifier(name) ? [name.text] : []
  })
}

/** `S.name` (value position) and `S.Name` (type position) for the identifier `namespace`. */
function memberNames(scope: ts.Node, namespace: string): string[] {
  const names: string[] = []
  const visit = (node: ts.Node) => {
    if (
      ts.isPropertyAccessExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === namespace
    ) {
      names.push(node.name.text)
    } else if (
      ts.isQualifiedName(node) &&
      ts.isIdentifier(node.left) &&
      node.left.text === namespace
    ) {
      names.push(node.right.text)
    }
    ts.forEachChild(node, visit)
  }
  visit(scope)
  return names
}

/** Names read off the module object that `moduleExpression` (an `import()` call) evaluates to. */
function dynamicModuleNames(moduleExpression: ts.Node): string[] {
  const expression = consumerOf(moduleExpression)
  const consumer = expression.parent
  if (ts.isVariableDeclaration(consumer) && ts.isObjectBindingPattern(consumer.name)) {
    return bindingNames(consumer.name)
  }
  if (ts.isPropertyAccessExpression(consumer) && consumer.expression === expression) {
    if (consumer.name.text !== 'then') return [consumer.name.text]
    const call = consumer.parent
    if (!ts.isCallExpression(call) || call.expression !== consumer) return []
    const [callback] = call.arguments
    if (!callback || (!ts.isArrowFunction(callback) && !ts.isFunctionExpression(callback))) {
      return []
    }
    const [parameter] = callback.parameters
    if (!parameter) return []
    if (ts.isObjectBindingPattern(parameter.name)) return bindingNames(parameter.name)
    if (ts.isIdentifier(parameter.name)) return memberNames(callback.body, parameter.name.text)
  }
  return []
}

/** The entry an `import('…')` call (or a call of a module-scope alias for one) loads. */
function dynamicImportSpecifier(node: ts.Node, aliases: Map<string, string>): string | undefined {
  if (!ts.isCallExpression(node)) return undefined
  if (node.expression.kind === ts.SyntaxKind.ImportKeyword) {
    const [argument] = node.arguments
    return argument && ts.isStringLiteral(argument) ? argument.text : undefined
  }
  return ts.isIdentifier(node.expression) ? aliases.get(node.expression.text) : undefined
}

/** `const load = () => import('sanity')` (expression or single-`return` body) → `load` → 'sanity'. */
function importAliases(source: ts.SourceFile): Map<string, string> {
  const aliases = new Map<string, string>()
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue
    for (const declaration of statement.declarationList.declarations) {
      const initializer = declaration.initializer
      if (!ts.isIdentifier(declaration.name) || !initializer) continue
      if (!ts.isArrowFunction(initializer) && !ts.isFunctionExpression(initializer)) continue
      let body: ts.Node | undefined = initializer.body
      if (ts.isBlock(body)) {
        const [only] = body.statements
        body = only && ts.isReturnStatement(only) ? only.expression : undefined
      }
      while (body && ts.isParenthesizedExpression(body)) body = body.expression
      const specifier = body && dynamicImportSpecifier(body, new Map())
      if (specifier) aliases.set(declaration.name.text, specifier)
    }
  }
  return aliases
}

/**
 * `importedNames` only matches specifiers written as string literals, so a file that never spells
 * an entry in quotes cannot report a hit and does not need to be parsed.
 */
function mentionsEntry(text: string, entries: Record<string, Set<string>>): boolean {
  return Object.keys(entries).some(
    (entry) => text.includes(`'${entry}'`) || text.includes(`"${entry}"`),
  )
}

function importedNames(file: string, text: string, entries: Record<string, Set<string>>): Hit[] {
  if (!mentionsEntry(text, entries)) return []
  const source = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  )
  const hits: Hit[] = []
  const report = (specifier: string, candidates: string[]) => {
    const internal = entries[specifier]
    if (!internal) return
    const names = [...new Set(candidates.filter((name) => internal.has(name)))]
    if (names.length > 0) hits.push({specifier, names})
  }

  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) {
      continue
    }
    const specifier = statement.moduleSpecifier.text
    const bindings = statement.importClause?.namedBindings
    if (!bindings) continue
    if (ts.isNamedImports(bindings)) {
      report(
        specifier,
        bindings.elements.map((element) => (element.propertyName ?? element.name).text),
      )
    } else if (entries[specifier]) {
      report(specifier, memberNames(source, bindings.name.text))
    }
  }

  const aliases = importAliases(source)
  const visit = (node: ts.Node) => {
    const specifier = dynamicImportSpecifier(node, aliases)
    if (specifier && entries[specifier]) report(specifier, dynamicModuleNames(node))
    ts.forEachChild(node, visit)
  }
  visit(source)

  return hits
}

/**
 * The static imports and re-exports of a module that remain after compilation, with the value
 * names they bring in. An import whose every specifier is a type is erased; a dynamic `import()`
 * is not a static import.
 */
function runtimeImports(file: string, text: string): Hit[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest)
  const imports: Hit[] = []
  for (const statement of source.statements) {
    if (ts.isImportDeclaration(statement) && ts.isStringLiteral(statement.moduleSpecifier)) {
      const clause = statement.importClause
      if (clause?.isTypeOnly) continue
      const names: string[] = []
      if (clause?.name) names.push('default')
      const bindings = clause?.namedBindings
      if (bindings && ts.isNamespaceImport(bindings)) names.push('*')
      if (bindings && ts.isNamedImports(bindings)) {
        for (const element of bindings.elements) {
          if (!element.isTypeOnly) names.push(element.name.text)
        }
      }
      if (clause && names.length === 0) continue
      imports.push({specifier: statement.moduleSpecifier.text, names})
    } else if (
      ts.isExportDeclaration(statement) &&
      !statement.isTypeOnly &&
      statement.moduleSpecifier &&
      ts.isStringLiteral(statement.moduleSpecifier)
    ) {
      const clause = statement.exportClause
      if (
        clause &&
        ts.isNamedExports(clause) &&
        clause.elements.length > 0 &&
        clause.elements.every((element) => element.isTypeOnly)
      ) {
        continue
      }
      imports.push({specifier: statement.moduleSpecifier.text, names: ['*']})
    }
  }
  return imports
}

function resolveRelative(from: string, specifier: string): string | undefined {
  if (!specifier.startsWith('.')) return undefined
  const base = path.resolve(path.dirname(from), specifier)
  const candidates = [
    base,
    ...['.ts', '.tsx', '.js', '.jsx', '.mjs'].map((extension) => `${base}${extension}`),
    ...['index.ts', 'index.tsx', 'index.js'].map((index) => path.join(base, index)),
  ]
  return candidates.find((file) => fs.existsSync(file) && fs.statSync(file).isFile())
}

/**
 * Every module that a `sanity.config.ts(x)` in `STUDIO_DIRS` evaluates before sign-in: the configs
 * and what they import statically through relative imports. A dynamic `import()`, and so
 * `lazy()`, ends the walk, because that module loads later.
 */
function preSignInModules(): Set<string> {
  const queue = STUDIO_DIRS.flatMap((dir) => [...walk(path.join(repoRoot, dir))]).filter((file) =>
    /^sanity\.config\.tsx?$/.test(path.basename(file)),
  )
  const seen = new Set<string>()
  while (queue.length > 0) {
    const file = queue.pop()!
    if (seen.has(file)) continue
    seen.add(file)
    for (const {specifier} of runtimeImports(file, fs.readFileSync(file, 'utf8'))) {
      const local = resolveRelative(file, specifier)
      if (local) queue.push(local)
    }
  }
  return seen
}

describe('repo code does not import @internal symbols from the public entries', () => {
  const onInternalsEntry = internalsEntryNames()
  // On v6 a module a studio config evaluates before sign-in may take a name that only the
  // after-sign-in paths export from the public entry that carries it, since it cannot import them
  const afterSignInOnly = MAJOR === 'v6' ? afterSignInOnlyNames() : new Set<string>()

  test(
    'a name counts when the internals entry or any of its subpaths exports it',
    {timeout: DTS_PARSE_TIMEOUT},
    () => {
      const project = new Project({skipAddingFilesFromTsConfig: true})
      const [base, ...subpaths] = internalsEntryDtsFiles().map(
        ({file}) => new Set(project.addSourceFileAtPath(file).getExportedDeclarations().keys()),
      )
      const onSubpathsOnly = subpaths.flatMap((names) =>
        [...names].filter((name) => !base!.has(name)),
      )
      expect(onSubpathsOnly.length).toBeGreaterThan(0)
      expect(onSubpathsOnly.filter((name) => !onInternalsEntry.has(name))).toEqual([])
    },
  )
  const entries = Object.fromEntries(
    Object.entries(PUBLIC_ENTRIES).map(([entry, dtsFile]) => [
      entry,
      internalNamesOf(dtsFile, onInternalsEntry),
    ]),
  )

  const offendersByDir = new Map<string, string[]>()
  beforeAll(() => {
    const preSignIn = afterSignInOnly.size > 0 ? preSignInModules() : new Set<string>()
    for (const dir of SCANNED_DIRS) {
      const offenders: string[] = []
      for (const file of walk(path.join(repoRoot, dir))) {
        const text = fs.readFileSync(file, 'utf8')
        for (const {specifier, names} of importedNames(file, text, entries)) {
          const flagged = preSignIn.has(file)
            ? names.filter((name) => !afterSignInOnly.has(name))
            : names
          if (flagged.length === 0) continue
          offenders.push(
            `${path.relative(repoRoot, file)}: {${flagged.join(', ')}} from '${specifier}'`,
          )
        }
      }
      offendersByDir.set(dir, offenders)
    }
  }, SCAN_TIMEOUT)

  for (const dir of SCANNED_DIRS) {
    test(dir, () => {
      expect(
        offendersByDir.get(dir),
        `Import @internal symbols relatively (inside packages/sanity) or from sanity/_dangerously_use_private_internals_that_do_not_follow_semver (everywhere else), not from the public entries.`,
      ).toEqual([])
    })
  }
})

describe('modules a studio config evaluates before sign-in do not import the after-sign-in internals', () => {
  const offenders = new Map<string, string[]>()
  beforeAll(() => {
    for (const file of preSignInModules()) {
      const imports = runtimeImports(file, fs.readFileSync(file, 'utf8')).filter(({specifier}) =>
        AFTER_SIGN_IN_PATHS.includes(specifier),
      )
      if (imports.length === 0) continue
      offenders.set(
        path.relative(repoRoot, file),
        imports.map(({specifier, names}) => `{${names.join(', ')}} from '${specifier}'`),
      )
    }
  }, SCAN_TIMEOUT)

  test(STUDIO_DIRS.join(', '), () => {
    expect(
      [...offenders]
        .filter(([file]) => !(file in PRE_SIGN_IN_BASELINE))
        .map(([file, imports]) => `${file}: ${imports.join('; ')}`),
      `A studio config evaluates these modules before sign-in. Load the code lazily (lazy() or a dynamic import()), or import the names from their public entry while it still exports them.`,
    ).toEqual([])
  })

  test('preSignInBaseline.ts lists only modules that still import them', () => {
    expect(
      Object.keys(PRE_SIGN_IN_BASELINE).filter((file) => !offenders.has(file)),
      `These modules no longer import an after-sign-in path before sign-in. Remove them from preSignInBaseline.ts.`,
    ).toEqual([])
  })

  test('every module preSignInBaseline.ts lists has a reason', () => {
    expect(
      Object.entries(PRE_SIGN_IN_BASELINE)
        .filter(([, {reason}]) => !reason.trim())
        .map(([file]) => file),
    ).toEqual([])
  })
})

const RE_EXPORTED_AREAS = ['core', 'structure', 'router', 'presentation'].map((area) =>
  path.join('packages/sanity/src', area),
)

/**
 * The internals entry or subpath specifiers a module imports, re-exports, `import()`s or
 * `vi.mock()`s.
 */
function internalsEntryImports(file: string, text: string): string[] {
  if (!text.includes(INTERNALS_ENTRY)) return []
  const specifiers: string[] = []
  const visit = (node: ts.Node) => {
    const specifier =
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier
        ? node.moduleSpecifier
        : ts.isCallExpression(node) &&
            (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
              (ts.isPropertyAccessExpression(node.expression) &&
                ts.isIdentifier(node.expression.expression) &&
                node.expression.expression.text === 'vi'))
          ? node.arguments[0]
          : undefined
    if (specifier && ts.isStringLiteral(specifier) && isInternalsEntry(specifier.text)) {
      specifiers.push(specifier.text)
    }
    ts.forEachChild(node, visit)
  }
  visit(ts.createSourceFile(file, text, ts.ScriptTarget.Latest))
  return specifiers
}

describe('the areas the internals entry re-exports do not import it', () => {
  const offendersByDir = new Map<string, string[]>()
  beforeAll(() => {
    for (const dir of RE_EXPORTED_AREAS) {
      const offenders: string[] = []
      for (const file of walk(path.join(repoRoot, dir))) {
        if (internalsEntryImports(file, fs.readFileSync(file, 'utf8')).length > 0) {
          offenders.push(path.relative(repoRoot, file))
        }
      }
      offendersByDir.set(dir, offenders)
    }
  }, SCAN_TIMEOUT)

  test('finds imports of the internals entry and of every subpath, and nothing else', () => {
    expect(
      internalsEntryImports(
        'fixture.ts',
        [
          `import {a} from '${INTERNALS_ENTRY}'`,
          `import {b} from '${INTERNALS_ENTRY}/structure'`,
          `export {c} from '${INTERNALS_ENTRY}/lazy'`,
          `const d = () => import('${INTERNALS_ENTRY}/2')`,
          `vi.mock('${INTERNALS_ENTRY}/hooks')`,
          "import {e} from 'sanity'",
          `/** import {f} from '${INTERNALS_ENTRY}/1' */`,
          `const g = '${INTERNALS_ENTRY}/router'`,
        ].join('\n'),
      ),
    ).toEqual([
      INTERNALS_ENTRY,
      `${INTERNALS_ENTRY}/structure`,
      `${INTERNALS_ENTRY}/lazy`,
      `${INTERNALS_ENTRY}/2`,
      `${INTERNALS_ENTRY}/hooks`,
    ])
  })

  for (const dir of RE_EXPORTED_AREAS) {
    test(dir, () => {
      expect(
        offendersByDir.get(dir),
        `Import internals relatively from the declaring module, not from ${INTERNALS_ENTRY} or its subpaths.`,
      ).toEqual([])
    })
  }
})

/**
 * The scanner itself, on fixtures: one case per import form it claims to cover, each with a
 * public name as a control, plus the forms it must leave alone. Without this the repo-wide
 * tests above would stay green if `importedNames` stopped finding anything.
 */
describe('importedNames', () => {
  const entries: Record<string, Set<string>> = {
    'sanity': new Set(['useEditState', 'LoadingBlock']),
    'sanity/structure': new Set(['useDocumentPane']),
    'sanity/router': new Set(['decodeJsonParams']),
  }

  const cases: {name: string; source: string; expected: Hit[]}[] = [
    {
      name: 'named import',
      source: `import {defineConfig, useEditState, type LoadingBlock} from 'sanity'\n`,
      expected: [{specifier: 'sanity', names: ['useEditState', 'LoadingBlock']}],
    },
    {
      name: 'named import with an alias',
      source: `import {useEditState as useState} from 'sanity'\n`,
      expected: [{specifier: 'sanity', names: ['useEditState']}],
    },
    {
      name: 'named import with a double-quoted specifier',
      source: `import {useDocumentPane} from "sanity/structure"\n`,
      expected: [{specifier: 'sanity/structure', names: ['useDocumentPane']}],
    },
    {
      name: 'namespace import, value and type position',
      source: [
        `import * as S from 'sanity'`,
        `export const a = S.useEditState`,
        `export const b = S.defineConfig({})`,
        `export type C = S.Schema`,
        `export type D = S.LoadingBlock`,
      ].join('\n'),
      expected: [{specifier: 'sanity', names: ['useEditState', 'LoadingBlock']}],
    },
    {
      name: 'dynamic import, destructured',
      source: `export async function f() { const {useDocumentPane, structureTool} = await import('sanity/structure'); return [useDocumentPane, structureTool] }\n`,
      expected: [{specifier: 'sanity/structure', names: ['useDocumentPane']}],
    },
    {
      name: 'dynamic import, property access through await, parentheses and a non-null assertion',
      source: `export async function f() { return (await import('sanity/router'))!.decodeJsonParams }\n`,
      expected: [{specifier: 'sanity/router', names: ['decodeJsonParams']}],
    },
    {
      name: 'dynamic import handed to then() with a parameter',
      source: `export const p = import('sanity').then((m) => ({default: m.useEditState, other: m.defineConfig}))\n`,
      expected: [{specifier: 'sanity', names: ['useEditState']}],
    },
    {
      name: 'dynamic import handed to then() with a destructuring parameter',
      source: `export const p = import('sanity').then(({useEditState, defineConfig}) => [useEditState, defineConfig])\n`,
      expected: [{specifier: 'sanity', names: ['useEditState']}],
    },
    {
      name: 'dynamic import through a module-scope arrow alias',
      source: [
        `const load = () => import('sanity')`,
        `export async function f() { const {useEditState} = await load(); return useEditState }`,
        `export const p = load().then((m) => m.LoadingBlock)`,
      ].join('\n'),
      expected: [
        {specifier: 'sanity', names: ['useEditState']},
        {specifier: 'sanity', names: ['LoadingBlock']},
      ],
    },
    {
      name: 'dynamic import through a module-scope alias with a return statement',
      source: [
        `const load = function () { return import('sanity/structure') }`,
        `export const p = load().then(({useDocumentPane}) => useDocumentPane)`,
      ].join('\n'),
      expected: [{specifier: 'sanity/structure', names: ['useDocumentPane']}],
    },
    {
      name: 'public names only',
      source: [
        `import {defineConfig} from 'sanity'`,
        `import * as S from 'sanity/structure'`,
        `export const a = S.structureTool`,
        `export const p = import('sanity/router').then((m) => m.useRouter)`,
      ].join('\n'),
      expected: [],
    },
    {
      name: 'other modules',
      source: [
        `import {useEditState} from 'other'`,
        `import * as S from 'sanity-plugin-x'`,
        `export const a = S.useEditState`,
        `export const p = import('./local').then((m) => m.useEditState)`,
      ].join('\n'),
      expected: [],
    },
  ]

  for (const [index, {name, source, expected}] of cases.entries()) {
    test(name, () => {
      expect(importedNames(`case-${index}.tsx`, source, entries)).toEqual(expected)
    })
  }
})

/**
 * The walk that decides which modules load before sign-in, on fixtures: a type-only import is
 * erased and does not load its module, a dynamic `import()` loads it later.
 */
describe('runtimeImports', () => {
  const cases: {name: string; source: string; expected: Hit[]}[] = [
    {
      name: 'value imports, with the type specifiers left out',
      source: `import {FieldPresence, type PresenceLocation} from 'sanity/lazy'\n`,
      expected: [{specifier: 'sanity/lazy', names: ['FieldPresence']}],
    },
    {
      name: 'default, namespace and side-effect imports',
      source: [`import X from './x'`, `import * as Y from './y'`, `import './z'`].join('\n'),
      expected: [
        {specifier: './x', names: ['default']},
        {specifier: './y', names: ['*']},
        {specifier: './z', names: []},
      ],
    },
    {
      name: 're-exports',
      source: [`export {a} from './a'`, `export * from './b'`, `export type {C} from './c'`].join(
        '\n',
      ),
      expected: [
        {specifier: './a', names: ['*']},
        {specifier: './b', names: ['*']},
      ],
    },
    {
      name: 're-exports whose specifiers are all types, which compilation erases as well',
      source: [`export {type A} from './a'`, `export {type B, c} from './bc'`].join('\n'),
      expected: [{specifier: './bc', names: ['*']}],
    },
    {
      name: 'imports erased by compilation, and dynamic imports',
      source: [
        `import type {A} from './a'`,
        `import {type B} from './b'`,
        `const C = lazy(() => import('./c'))`,
        `export const d = () => import('./d')`,
      ].join('\n'),
      expected: [],
    },
  ]

  for (const [index, {name, source, expected}] of cases.entries()) {
    test(name, () => {
      expect(runtimeImports(`case-${index}.tsx`, source)).toEqual(expected)
    })
  }
})
