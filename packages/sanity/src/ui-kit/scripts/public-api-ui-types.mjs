// Lists the public API names of `sanity`, `sanity/structure`, `sanity/router` and
// `sanity/presentation` whose declared types mention a type from `@sanity/ui`, `ui5` or
// `styled-components`. It reads the declaration files the package build emits (`pnpm --filter
// sanity build`), so those are the types a studio author's editor sees.
//
//   node packages/sanity/src/ui-kit/scripts/public-api-ui-types.mjs            # JSON on stdout
//   node packages/sanity/src/ui-kit/scripts/public-api-ui-types.mjs --markdown # tables on stdout
//
// A name is reported when the declaration it exports, or a declaration that one references (in the
// same chunk or another, followed to a depth of `MAX_DEPTH`), imports a type from those packages.
/* oxlint-disable no-console -- CLI script that prints its result */
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {parseModule, specifierName, walk} from './parseModule.mjs'

const LIB_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../lib')
const ENTRIES = [
  {entry: 'sanity', file: 'index.d.ts'},
  {entry: 'sanity/structure', file: 'structure.d.ts'},
  {entry: 'sanity/router', file: 'router.d.ts'},
  {entry: 'sanity/presentation', file: 'presentation.d.ts'},
]
const MAX_DEPTH = 6
const isUiSource = (source) =>
  source === 'ui5' ||
  source === '@sanity/ui' ||
  source.startsWith('@sanity/ui/') ||
  source === 'styled-components'

/** @typedef {{name: string, source: string}} UiType */

/** Code unit order, so the output does not depend on the locale. */
function compareStrings(a, b) {
  if (a === b) return 0
  return a < b ? -1 : 1
}

const moduleCache = new Map()

/** Declarations, imports and exports of one declaration file. */
function readModule(file) {
  const cached = moduleCache.get(file)
  if (cached) return cached

  const program = parseModule(fs.readFileSync(file, 'utf8'), file).program
  /** @type {Map<string, any[]>} */
  const declarations = new Map()
  /** @type {Map<string, {source: string, imported: string}>} */
  const imports = new Map()
  /** @type {Map<string, {source: string | null, local: string}>} exported name -> where it lives */
  const exports = new Map()

  const declare = (name, node) => {
    if (!declarations.has(name)) declarations.set(name, [])
    declarations.get(name).push(node)
  }

  for (const node of program.body) {
    if (node.type === 'ImportDeclaration') {
      for (const spec of node.specifiers) {
        imports.set(spec.local.name, {
          source: node.source.value,
          imported:
            spec.type === 'ImportSpecifier'
              ? specifierName(spec.imported)
              : spec.type === 'ImportDefaultSpecifier'
                ? 'default'
                : '*',
        })
      }
    } else if (node.type === 'ExportNamedDeclaration') {
      if (node.declaration) {
        for (const name of declaredNames(node.declaration)) {
          declare(name, node.declaration)
          exports.set(name, {source: null, local: name})
        }
      }
      for (const spec of node.specifiers ?? []) {
        if (spec.type !== 'ExportSpecifier') continue
        exports.set(specifierName(spec.exported), {
          source: node.source?.value ?? null,
          local: specifierName(spec.local),
        })
      }
    } else {
      for (const name of declaredNames(node)) declare(name, node)
    }
  }

  const result = {file, declarations, imports, exports}
  moduleCache.set(file, result)
  return result
}

function declaredNames(node) {
  switch (node.type) {
    case 'VariableDeclaration':
      return node.declarations.flatMap((d) => (d.id.type === 'Identifier' ? [d.id.name] : []))
    case 'TSDeclareFunction':
    case 'FunctionDeclaration':
    case 'ClassDeclaration':
    case 'TSInterfaceDeclaration':
    case 'TSTypeAliasDeclaration':
    case 'TSEnumDeclaration':
      return node.id ? [node.id.name] : []
    default:
      return []
  }
}

function rootIdentifier(node) {
  if (!node) return null
  if (node.type === 'Identifier') return node.name
  if (node.type === 'TSQualifiedName') return rootIdentifier(node.left)
  if (node.type === 'MemberExpression') return rootIdentifier(node.object)
  return null
}

/** Every identifier a declaration uses as a type, and the `import('x').Y` types it writes inline. */
function referencesOf(declaration) {
  const names = new Set()
  /** @type {UiType[]} */
  const inline = []
  walk(declaration, (node) => {
    switch (node.type) {
      case 'TSTypeReference':
        names.add(rootIdentifier(node.typeName))
        break
      case 'TSTypeQuery':
        names.add(rootIdentifier(node.exprName))
        break
      case 'TSInterfaceHeritage':
      case 'TSClassImplements':
      case 'TSExpressionWithTypeArguments':
        names.add(rootIdentifier(node.expression))
        break
      case 'ClassDeclaration':
        if (node.superClass) names.add(rootIdentifier(node.superClass))
        break
      case 'TSImportType': {
        const source = node.argument?.value ?? node.argument?.literal?.value
        if (typeof source === 'string' && isUiSource(source)) {
          inline.push({name: node.qualifier ? rootIdentifier(node.qualifier) : '*', source})
        }
        break
      }
      default:
    }
  })
  names.delete(null)
  return {names, inline}
}

function resolveChunk(fromFile, specifier) {
  if (!specifier.startsWith('.')) return null
  const base = path.resolve(path.dirname(fromFile), specifier)
  for (const candidate of [
    base.replace(/\.js$/, '.d.ts'),
    `${base}.d.ts`,
    base.replace(/\.mjs$/, '.d.mts'),
  ]) {
    if (fs.existsSync(candidate)) return candidate
  }
  return null
}

/**
 * The ui types the declaration `name` of `file` mentions, directly or through the declarations it
 * references.
 * @returns {Map<string, UiType>} key `source:name`
 */
function uiTypesOf(file, name, seen = new Set(), depth = 0) {
  const found = new Map()
  const key = `${file}#${name}`
  if (seen.has(key) || depth > MAX_DEPTH) return found
  seen.add(key)

  const mod = readModule(file)
  const add = (type) => found.set(`${type.source}:${type.name}`, type)

  const exported = mod.exports.get(name)
  if (exported?.source) {
    const chunk = resolveChunk(file, exported.source)
    if (chunk) {
      for (const [k, v] of uiTypesOf(chunk, exported.local, seen, depth + 1)) found.set(k, v)
    }
    return found
  }
  const localName = exported?.local ?? name

  const imported = mod.imports.get(localName)
  if (imported) {
    if (isUiSource(imported.source)) add({name: imported.imported, source: imported.source})
    else {
      const chunk = resolveChunk(file, imported.source)
      if (chunk) {
        for (const [k, v] of uiTypesOf(chunk, imported.imported, seen, depth + 1)) found.set(k, v)
      }
    }
    return found
  }

  for (const declaration of mod.declarations.get(localName) ?? []) {
    const {names, inline} = referencesOf(declaration)
    for (const type of inline) add(type)
    for (const reference of names) {
      for (const [k, v] of uiTypesOf(file, reference, seen, depth + 1)) found.set(k, v)
    }
  }
  return found
}

export function findPublicApiUiTypes() {
  const report = []
  for (const {entry, file} of ENTRIES) {
    const entryFile = path.join(LIB_DIR, file)
    const mod = readModule(entryFile)
    for (const name of [...mod.exports.keys()].toSorted(compareStrings)) {
      const types = uiTypesOf(entryFile, name, new Set())
      if (types.size) {
        report.push({
          entry,
          name,
          types: [...types.values()].map((t) => `${t.source}:${t.name}`).toSorted(compareStrings),
        })
      }
    }
  }
  return {entries: ENTRIES.map((e) => e.entry), report}
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!fs.existsSync(path.join(LIB_DIR, 'index.d.ts'))) {
    console.error('Build the package first: pnpm --filter sanity build')
    process.exitCode = 1
  } else {
    const result = findPublicApiUiTypes()
    if (process.argv.includes('--markdown')) {
      for (const entry of result.entries) {
        const rows = result.report.filter((r) => r.entry === entry)
        console.log(`\n### \`${entry}\` (${rows.length} names)\n`)
        console.log(
          '| Exported name | v4 / ui5 / styled-components types it mentions |',
          '\n| --- | --- |',
        )
        for (const row of rows)
          console.log(`| \`${row.name}\` | ${row.types.map((t) => `\`${t}\``).join(', ')} |`)
      }
    } else {
      console.log(JSON.stringify(result, null, 2))
    }
  }
}
