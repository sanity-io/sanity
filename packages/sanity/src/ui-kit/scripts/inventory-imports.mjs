// Counts every name the repository imports from `@sanity/ui` (any subpath), `ui5` and
// `styled-components`, per file. The numbers in `ui-kit/PORTING.md` come from this script.
//
// Run from anywhere in the repository:
//   node packages/sanity/src/ui-kit/scripts/inventory-imports.mjs            # JSON on stdout
//   node packages/sanity/src/ui-kit/scripts/inventory-imports.mjs --markdown # tables on stdout
//
// Imports are read with the TypeScript parser, so multi-line specifiers, `import type`, inline
// `type` modifiers, `export … from`, `import('…')` types and expressions, `require()` and
// `vi.mock('…')` factories are all counted, and comments and strings are not.
/* oxlint-disable no-console -- CLI script that prints its result */
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {parseModule, specifierName, walk} from './parseModule.mjs'

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..')
const ROOTS = ['packages', 'dev', 'e2e', 'perf', 'examples']
const SOURCE_FILE = /\.(?:[cm]?[jt]sx?)$/
const MODULES = [
  {name: '@sanity/ui', test: (s) => s === '@sanity/ui' || s.startsWith('@sanity/ui/')},
  {name: 'ui5', test: (s) => s === 'ui5' || s.startsWith('ui5/')},
  {name: 'styled-components', test: (s) => s === 'styled-components'},
]
/** Files of the kit itself, the theme package and generated output are not call sites. */
const EXCLUDED = [/^packages\/sanity\/src\/ui-kit\//, /^packages\/@repo\/eval-sanity-theme\//]

/** The workspace a file belongs to, for the per-area breakdown. */
function areaOf(file) {
  if (file.startsWith('packages/sanity/')) return 'sanity'
  if (file.startsWith('packages/@sanity/vision/')) return 'vision'
  if (file.startsWith('packages/@sanity/')) return '@sanity/*'
  if (file.startsWith('packages/@repo/')) return '@repo/*'
  if (file.startsWith('packages/')) return 'packages/other'
  return file.split('/')[0]
}

function moduleOf(specifier) {
  return MODULES.find((m) => m.test(specifier))
}

function listFiles() {
  const out = execFileSync('git', ['ls-files', '-z', ...ROOTS], {
    cwd: REPO_ROOT,
    maxBuffer: 256 * 1024 * 1024,
  })
  return out
    .toString()
    .split('\0')
    .filter((file) => file && SOURCE_FILE.test(file) && !EXCLUDED.some((re) => re.test(file)))
}

/**
 * @param {string} text
 * @param {string} file
 * @returns {{specifier: string, names: {name: string, typeOnly: boolean}[], form: string}[]}
 */
export function readImports(text, file = 'file.tsx') {
  const found = []
  const stringOf = (node) => (node && node.type === 'StringLiteral' ? node.value : null)

  walk(parseModule(text, file).program, (node) => {
    switch (node.type) {
      case 'ImportDeclaration': {
        const names = node.specifiers.map((spec) => {
          const typeOnly = node.importKind === 'type' || spec.importKind === 'type'
          if (spec.type === 'ImportDefaultSpecifier') return {name: 'default', typeOnly}
          if (spec.type === 'ImportNamespaceSpecifier') return {name: '*', typeOnly}
          return {name: specifierName(spec.imported), typeOnly}
        })
        found.push({
          specifier: node.source.value,
          names,
          form: names.length ? 'import' : 'side-effect',
        })
        break
      }
      case 'ExportNamedDeclaration':
      case 'ExportAllDeclaration': {
        if (!node.source) break
        const names =
          node.type === 'ExportAllDeclaration'
            ? [{name: '*', typeOnly: node.exportKind === 'type'}]
            : node.specifiers.map((spec) => ({
                name: spec.type === 'ExportSpecifier' ? specifierName(spec.local) : '*',
                typeOnly: node.exportKind === 'type' || spec.exportKind === 'type',
              }))
        found.push({specifier: node.source.value, names, form: 'export-from'})
        break
      }
      case 'TSImportType': {
        const specifier = stringOf(node.argument) ?? stringOf(node.argument?.literal)
        if (specifier !== null) {
          found.push({
            specifier,
            names: node.qualifier ? [{name: leftmost(node.qualifier), typeOnly: true}] : [],
            form: 'import-type',
          })
        }
        break
      }
      case 'ImportExpression': {
        const specifier = stringOf(node.source)
        if (specifier !== null)
          found.push({specifier, names: dynamicNames(), form: 'dynamic-import'})
        break
      }
      case 'CallExpression': {
        const specifier = stringOf(node.arguments[0])
        if (specifier === null) break
        const callee = node.callee
        if (callee.type === 'Import') {
          found.push({specifier, names: dynamicNames(), form: 'dynamic-import'})
        } else if (callee.type === 'Identifier' && callee.name === 'require') {
          found.push({specifier, names: [], form: 'require'})
        } else if (
          callee.type === 'MemberExpression' &&
          callee.object.type === 'Identifier' &&
          callee.object.name === 'vi' &&
          ['mock', 'doMock', 'importActual', 'importMock', 'unmock'].includes(callee.property.name)
        ) {
          found.push({specifier, names: [], form: `vi.${callee.property.name}`})
        }
        break
      }
      case 'TSModuleDeclaration': {
        if (node.id?.type === 'StringLiteral' && node.declare) {
          found.push({specifier: node.id.value, names: [], form: 'declare-module'})
        }
        break
      }
      default:
    }
  })
  return found
}

function leftmost(entity) {
  return entity.type === 'TSQualifiedName' ? leftmost(entity.left) : entity.name
}

/** A dynamic import cannot be attributed to a name without data flow, so it counts as `*`. */
function dynamicNames() {
  return [{name: '*', typeOnly: false}]
}

export function inventory(
  files = listFiles(),
  read = (f) => fs.readFileSync(path.join(REPO_ROOT, f), 'utf8'),
) {
  /** @type {Map<string, {module: string, specifier: string, name: string, files: Set<string>, typeOnlyFiles: Set<string>, areas: Map<string, Set<string>>, forms: Set<string>}>} */
  const byName = new Map()
  const bySpecifier = new Map()
  const filesPerModule = new Map(MODULES.map((m) => [m.name, new Set()]))

  for (const file of files) {
    const text = read(file)
    if (!/@sanity\/ui|ui5|styled-components/.test(text)) continue
    for (const entry of readImports(text, file)) {
      const mod = moduleOf(entry.specifier)
      if (!mod) continue
      filesPerModule.get(mod.name).add(file)
      const specifierKey = entry.specifier
      if (!bySpecifier.has(specifierKey)) bySpecifier.set(specifierKey, new Set())
      bySpecifier.get(specifierKey).add(file)
      const names = entry.names.length ? entry.names : [{name: `(${entry.form})`, typeOnly: false}]
      for (const {name, typeOnly} of names) {
        const key = `${mod.name} ${entry.specifier} ${name}`
        let record = byName.get(key)
        if (!record) {
          record = {
            module: mod.name,
            specifier: entry.specifier,
            name,
            files: new Set(),
            typeOnlyFiles: new Set(),
            areas: new Map(),
            forms: new Set(),
          }
          byName.set(key, record)
        }
        record.files.add(file)
        record.forms.add(entry.form)
        if (typeOnly) record.typeOnlyFiles.add(file)
        const area = areaOf(file)
        if (!record.areas.has(area)) record.areas.set(area, new Set())
        record.areas.get(area).add(file)
      }
    }
  }

  const names = [...byName.values()]
    .map((r) => ({
      module: r.module,
      specifier: r.specifier,
      name: r.name,
      files: r.files.size,
      typeOnlyFiles: r.typeOnlyFiles.size,
      forms: [...r.forms].sort(),
      areas: Object.fromEntries(
        [...r.areas].map(([area, set]) => [area, set.size]).sort(([a], [b]) => a.localeCompare(b)),
      ),
    }))
    .sort(
      (a, b) =>
        a.module.localeCompare(b.module) || b.files - a.files || a.name.localeCompare(b.name),
    )

  return {
    filesPerModule: Object.fromEntries([...filesPerModule].map(([m, set]) => [m, set.size])),
    filesPerModuleAndArea: Object.fromEntries(
      [...filesPerModule].map(([m, set]) => {
        const areas = new Map()
        for (const file of set) areas.set(areaOf(file), (areas.get(areaOf(file)) ?? 0) + 1)
        return [m, Object.fromEntries([...areas].sort(([a], [b]) => a.localeCompare(b)))]
      }),
    ),
    specifiers: Object.fromEntries(
      [...bySpecifier].map(([s, set]) => [s, set.size]).sort((a, b) => b[1] - a[1]),
    ),
    names,
  }
}

function toMarkdown(result) {
  const lines = []
  lines.push('Files importing each module: ' + JSON.stringify(result.filesPerModule))
  lines.push('')
  for (const mod of MODULES) {
    lines.push(`### \`${mod.name}\``, '')
    lines.push(
      '| Specifier | Name | Files | Type-only files | Areas |',
      '| --- | --- | ---: | ---: | --- |',
    )
    for (const row of result.names.filter((n) => n.module === mod.name)) {
      const areas = Object.entries(row.areas)
        .map(([area, count]) => `${area} ${count}`)
        .join(', ')
      lines.push(
        `| \`${row.specifier}\` | \`${row.name}\` | ${row.files} | ${row.typeOnlyFiles} | ${areas} |`,
      )
    }
    lines.push('')
  }
  return lines.join('\n')
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = inventory()
  console.log(
    process.argv.includes('--markdown') ? toMarkdown(result) : JSON.stringify(result, null, 2),
  )
}
