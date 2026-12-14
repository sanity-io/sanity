// Codemod for the port workers of the Studio UI stack eval: rewrites the names a file imports from
// `ui5`, `@sanity/ui` and `@sanity/ui/<subpath>` into one import from the Studio UI kit, for every
// name the kit exports. Names the kit does not export stay where they are, and so does anything
// that is not a named import (`import * as`, a default import, `vi.mock()`, `import()`): those are
// listed as "manual" in the output.
//
//   node packages/sanity/src/ui-kit/scripts/port-imports.mjs [--dry-run] [--json] <file…>
//
// Options:
//   --dry-run          Print what would change; write nothing.
//   --json             Print one JSON object per file instead of text.
//   --kit-names a,b    Use these names instead of reading what `ui-kit/index.ts` exports.
//
// The kit import of a file inside `packages/sanity` is the relative path to `src/ui-kit`. Anywhere
// else the kit has no public entry yet, so the import gets the internals-entry placeholder and a
// TODO. Run `pnpm exec oxfmt <file>` afterwards: the output is not formatted or sorted.
/* oxlint-disable no-console -- CLI script that prints its result */
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {parseModule, specifierName} from './parseModule.mjs'

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url))
const DEFAULT_KIT_DIR = path.resolve(SCRIPT_DIR, '..')
const SANITY_PACKAGE_DIR = path.resolve(DEFAULT_KIT_DIR, '../..')
const INTERNALS_PLACEHOLDER = 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver'
const TODO_COMMENT =
  '// TODO(ui-kit): import from the kit once it has an entry this package can reach'
const RESTRICTED_IMPORT_COMMENT = /oxlint-disable-next-line\s+(?:eslint\/)?no-restricted-imports/

/** Whether `source` is one of the modules the kit replaces. */
export function isPortedSource(source) {
  return source === 'ui5' || source === '@sanity/ui' || source.startsWith('@sanity/ui/')
}

const EXTENSIONS = ['.ts', '.tsx', '/index.ts', '/index.tsx']

function resolveModule(fromFile, specifier) {
  const base = path.resolve(path.dirname(fromFile), specifier)
  for (const extension of ['', ...EXTENSIONS]) {
    const candidate = base + extension
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate
  }
  return null
}

function declarationNames(declaration) {
  switch (declaration.type) {
    case 'VariableDeclaration':
      return declaration.declarations.flatMap((d) =>
        d.id.type === 'Identifier' ? [d.id.name] : [],
      )
    case 'FunctionDeclaration':
    case 'ClassDeclaration':
    case 'TSInterfaceDeclaration':
    case 'TSTypeAliasDeclaration':
    case 'TSEnumDeclaration':
      return declaration.id ? [declaration.id.name] : []
    default:
      return []
  }
}

/**
 * The names a module exports, following `export * from` and `export {…} from` through the kit's
 * own files. `export * as ns` exports `ns`.
 *
 * @param {string} entryFile
 * @returns {Set<string>}
 */
export function readKitNames(entryFile = path.join(DEFAULT_KIT_DIR, 'index.ts')) {
  const names = new Set()
  const seen = new Set()

  function visit(file) {
    if (seen.has(file)) return
    seen.add(file)
    const program = parseModule(fs.readFileSync(file, 'utf8'), file).program

    for (const node of program.body) {
      if (node.type === 'ExportNamedDeclaration') {
        if (node.declaration) {
          for (const name of declarationNames(node.declaration)) names.add(name)
        }
        for (const spec of node.specifiers) {
          if (spec.type === 'ExportSpecifier') names.add(specifierName(spec.exported))
          else if (spec.type === 'ExportNamespaceSpecifier') names.add(specifierName(spec.exported))
        }
      } else if (node.type === 'ExportAllDeclaration') {
        if (node.exported) {
          names.add(specifierName(node.exported))
        } else if (node.source.value.startsWith('.')) {
          const resolved = resolveModule(file, node.source.value)
          if (resolved) visit(resolved)
        }
      }
    }
  }

  visit(entryFile)
  return names
}

/** The module specifier the kit is imported from in `file`, and whether it needs a TODO. */
export function kitImportFor(file, kitDir = DEFAULT_KIT_DIR) {
  const insideSanity = path.resolve(file).startsWith(SANITY_PACKAGE_DIR + path.sep)
  if (!insideSanity) return {specifier: INTERNALS_PLACEHOLDER, todo: true}

  let relative = path
    .relative(path.dirname(path.resolve(file)), kitDir)
    .split(path.sep)
    .join('/')
  if (!relative.startsWith('.')) relative = `./${relative}`
  return {specifier: relative, todo: false}
}

function formatSpecifier({imported, local, typeOnly}) {
  const name = imported === local ? imported : `${imported} as ${local}`
  return typeOnly ? `type ${name}` : name
}

function compareSpecifiers(a, b) {
  return (
    a.imported.toLowerCase().localeCompare(b.imported.toLowerCase()) ||
    a.local.localeCompare(b.local)
  )
}

/**
 * @typedef {object} PortResult
 * @property {string} code - the new source, equal to the input when nothing changed
 * @property {boolean} changed
 * @property {string[]} moved - names now imported from the kit
 * @property {string[]} kept - names the kit does not export, still imported from their old module
 * @property {string[]} manual - things the codemod cannot port, for a human
 */

/**
 * @param {string} code
 * @param {{file: string, kitNames: ReadonlySet<string>, kitDir?: string}} options
 * @returns {PortResult}
 */
export function portImports(code, {file, kitNames, kitDir = DEFAULT_KIT_DIR}) {
  const program = parseModule(code, file).program
  const kit = kitImportFor(file, kitDir)

  const moved = []
  const kept = []
  const manual = []
  /** @type {{imported: string, local: string, typeOnly: boolean}[]} */
  const toKit = []
  const edits = []
  let existingKitImport = null
  let firstPortedStart = -1

  for (const node of program.body) {
    if (node.type !== 'ImportDeclaration') continue
    const source = node.source.value

    if (source === kit.specifier) {
      const plain = node.specifiers.every((spec) => spec.type === 'ImportSpecifier')
      if (plain && !existingKitImport) existingKitImport = node
      continue
    }
    if (!isPortedSource(source) || node.specifiers.length === 0) continue

    const named = node.specifiers.filter((spec) => spec.type === 'ImportSpecifier')
    if (named.length !== node.specifiers.length) {
      manual.push(`${source}: has a default or namespace import, port it by hand`)
      continue
    }

    const ported = []
    const remaining = []
    for (const spec of named) {
      const imported = specifierName(spec.imported)
      if (kitNames.has(imported)) ported.push(spec)
      else remaining.push(spec)
    }
    for (const spec of remaining) kept.push(specifierName(spec.imported))
    if (ported.length === 0) continue

    for (const spec of ported) {
      const entry = {
        imported: specifierName(spec.imported),
        local: spec.local.name,
        typeOnly: node.importKind === 'type' || spec.importKind === 'type',
      }
      moved.push(entry.imported)
      if (!toKit.some((e) => e.imported === entry.imported && e.local === entry.local)) {
        toKit.push(entry)
      }
    }

    const leading = leadingRestrictedImportComment(code, node)
    if (firstPortedStart === -1) firstPortedStart = leading?.start ?? node.start

    if (remaining.length === 0) {
      edits.push({start: leading?.start ?? node.start, end: lineEnd(code, node.end), text: ''})
    } else {
      const typeKeyword = node.importKind === 'type' ? 'type ' : ''
      const list = remaining.map((spec) =>
        formatSpecifier({
          imported: specifierName(spec.imported),
          local: spec.local.name,
          typeOnly: spec.importKind === 'type' && node.importKind !== 'type',
        }),
      )
      edits.push({
        start: node.start,
        end: node.end,
        text: `import ${typeKeyword}{${list.join(', ')}} from '${source}'`,
      })
    }
  }

  if (toKit.length === 0) {
    return {
      code,
      changed: false,
      moved: [],
      kept: unique(kept),
      manual: [...manual, ...findNonImportUses(program)],
    }
  }

  if (existingKitImport) {
    const merged = [...toKit]
    for (const spec of existingKitImport.specifiers) {
      const entry = {
        imported: specifierName(spec.imported),
        local: spec.local.name,
        typeOnly: existingKitImport.importKind === 'type' || spec.importKind === 'type',
      }
      if (!merged.some((e) => e.imported === entry.imported && e.local === entry.local)) {
        merged.push(entry)
      }
    }
    edits.push({
      start: existingKitImport.start,
      end: existingKitImport.end,
      text: kitImportText(merged, kit.specifier),
    })
  } else {
    const prefix = kit.todo ? `${TODO_COMMENT}\n` : ''
    edits.push({
      start: firstPortedStart,
      end: firstPortedStart,
      text: `${prefix}${kitImportText(toKit, kit.specifier)}\n`,
    })
  }

  manual.push(...findNonImportUses(program))

  return {
    code: applyEdits(code, edits),
    changed: true,
    moved: unique(moved),
    kept: unique(kept),
    manual: unique(manual).toSorted(compareStrings),
  }
}

function kitImportText(entries, specifier) {
  const list = entries.toSorted(compareSpecifiers).map(formatSpecifier)
  return `import {${list.join(', ')}} from '${specifier}'`
}

/** Code unit order, so the output does not depend on the locale. */
function compareStrings(a, b) {
  if (a === b) return 0
  return a < b ? -1 : 1
}

function unique(values) {
  return [...new Set(values)]
}

/** Edits never overlap; applying them from the end keeps the earlier offsets valid. */
function applyEdits(code, edits) {
  let result = code
  for (const edit of edits.toSorted((a, b) => b.start - a.start || b.end - a.end)) {
    result = result.slice(0, edit.start) + edit.text + result.slice(edit.end)
  }
  return result
}

/** The end of the line `offset` is on, including its newline. */
function lineEnd(code, offset) {
  const newline = code.indexOf('\n', offset)
  return newline === -1 ? code.length : newline + 1
}

/** The `// oxlint-disable-next-line no-restricted-imports` comment right above a declaration. */
function leadingRestrictedImportComment(code, node) {
  const comments = node.leadingComments
  const last = comments?.[comments.length - 1]
  if (!last || last.type !== 'CommentLine') return null
  if (!RESTRICTED_IMPORT_COMMENT.test(last.value)) return null
  if (code.slice(last.end, node.start).trim() !== '') return null
  const lineStart = code.lastIndexOf('\n', last.start - 1) + 1
  return {start: lineStart}
}

/** `vi.mock('@sanity/ui')`, `import('ui5')`, `export … from '@sanity/ui'`: left for a human. */
function findNonImportUses(program) {
  const found = []
  const stack = [program]
  while (stack.length) {
    const node = stack.pop()
    if (!node || typeof node.type !== 'string') continue
    if (
      (node.type === 'ExportNamedDeclaration' || node.type === 'ExportAllDeclaration') &&
      node.source &&
      isPortedSource(node.source.value)
    ) {
      found.push(`${node.source.value}: re-exported`)
    } else if (node.type === 'ImportExpression' && node.source.type === 'StringLiteral') {
      if (isPortedSource(node.source.value)) found.push(`${node.source.value}: dynamic import`)
    } else if (node.type === 'CallExpression' && node.arguments[0]?.type === 'StringLiteral') {
      const source = node.arguments[0].value
      const callee = node.callee
      const isViCall =
        callee.type === 'MemberExpression' &&
        callee.object.type === 'Identifier' &&
        callee.object.name === 'vi'
      if (isPortedSource(source) && (isViCall || callee.type === 'Import')) {
        found.push(`${source}: ${isViCall ? `vi.${callee.property.name}` : 'dynamic import'}`)
      }
    }
    for (const key of Object.keys(node)) {
      if (key === 'loc' || key.endsWith('Comments')) continue
      const value = node[key]
      if (Array.isArray(value)) stack.push(...value)
      else if (value && typeof value === 'object') stack.push(value)
    }
  }
  return unique(found)
}

function parseArguments(argv) {
  const options = {dryRun: false, json: false, kitNames: null, files: []}
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--dry-run') options.dryRun = true
    else if (arg === '--json') options.json = true
    else if (arg === '--kit-names')
      options.kitNames = new Set((argv[++i] ?? '').split(',').filter(Boolean))
    else if (arg.startsWith('--')) throw new Error(`Unknown option ${arg}`)
    else options.files.push(arg)
  }
  return options
}

function main(argv) {
  const options = parseArguments(argv)
  if (options.files.length === 0) {
    console.error('Usage: port-imports.mjs [--dry-run] [--json] [--kit-names a,b] <file…>')
    process.exitCode = 1
    return
  }
  const kitNames = options.kitNames ?? readKitNames()

  for (const file of options.files) {
    const absolute = path.resolve(file)
    const result = portImports(fs.readFileSync(absolute, 'utf8'), {file: absolute, kitNames})
    if (result.changed && !options.dryRun) fs.writeFileSync(absolute, result.code)

    if (options.json) {
      const {code: _code, ...summary} = result
      console.log(JSON.stringify({file, written: result.changed && !options.dryRun, ...summary}))
      continue
    }
    const status = result.changed ? (options.dryRun ? 'would change' : 'changed') : 'unchanged'
    console.log(`${file}: ${status}`)
    if (result.moved.length) console.log(`  moved: ${result.moved.join(', ')}`)
    if (result.kept.length) console.log(`  kept (not in the kit): ${result.kept.join(', ')}`)
    for (const item of result.manual) console.log(`  manual: ${item}`)
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2))
}
