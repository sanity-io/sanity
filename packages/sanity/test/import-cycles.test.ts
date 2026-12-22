// @vitest-environment node
import fs from 'node:fs'
import path from 'node:path'

import {parseSync} from 'vite'
import {expect, it} from 'vitest'

import pkg from '../package.json' with {type: 'json'}

/**
 * Fails when modules in `src` import each other in a circle through static imports of values.
 * Type-only imports are erased and dynamic imports run later, so neither counts.
 *
 * `import/no-cycle` reports most cycles sooner, in the editor. It skips the ten files of the diff
 * component registry, and it misses a cycle through `export * from './a'` (or `import './a'`) in a
 * file that also has `import {type A} from './a'`. This test covers both.
 */

const packageDir = path.resolve(import.meta.dirname, '..')

/**
 * The one import that closes the known cycle of the diff component registry (see the
 * `import/no-cycle` override in `.oxlintrc.json`). Exempting the import, and not the files in the
 * cycle, still catches a new cycle between those files. Do not add to it.
 */
const KNOWN_CYCLE = {
  from: 'src/core/field/diff/resolve/resolveDiffComponent.ts',
  to: 'src/core/field/diff/resolve/defaultComponents.ts',
}

/** For each module, the modules it imports and the line of the import */
type ImportGraph = Map<string, Map<string, number>>

/** The requests of the static imports and re-exports that are still there at runtime */
function getValueImports(file: string, code: string): {request: string; start: number}[] {
  const {module, errors} = parseSync(file, code)
  if (errors.length > 0) throw new Error(`Could not parse ${file}: ${errors[0].message}`)

  const imports = module.staticImports
    // An import without entries is a side-effect import: `import './a'`
    .filter(({entries}) => entries.length === 0 || entries.some((entry) => !entry.isType))
    .map(({moduleRequest, start}) => ({request: moduleRequest.value, start}))
  const reExports = module.staticExports.flatMap(({entries, start}) =>
    entries.flatMap(({moduleRequest, isType}) =>
      moduleRequest && !isType ? [{request: moduleRequest.value, start}] : [],
    ),
  )
  return [...imports, ...reExports]
}

function createImportGraph(): ImportGraph {
  const modules = new Set(
    fs
      .readdirSync(path.join(packageDir, 'src'), {recursive: true, encoding: 'utf8'})
      .filter((file) => /\.[cm]?[jt]sx?$/.test(file) && !file.endsWith('.d.ts'))
      .map((file) => path.posix.join('src', file.replaceAll(path.sep, '/'))),
  )
  // `sanity/router` and the other entries, which source files import by name
  const entries = new Map(
    Object.entries(pkg.exports).flatMap(([subpath, target]) =>
      typeof target === 'object' && 'monorepo' in target
        ? [[path.posix.join('sanity', subpath), path.posix.normalize(target.monorepo)]]
        : [],
    ),
  )

  const resolve = (importer: string, request: string): string | undefined => {
    if (!request.startsWith('.')) return entries.get(request)
    const target = path.posix.join(path.posix.dirname(importer), request)
    const resolved = ['', '.ts', '.tsx', '/index.ts', '/index.tsx']
      .map((suffix) => `${target}${suffix}`)
      .find((candidate) => modules.has(candidate))
    // A module this cannot find would hide the cycles that go through it
    if (!resolved && target.startsWith('src/') && !fs.existsSync(path.join(packageDir, target))) {
      throw new Error(`Could not resolve '${request}', imported by ${importer}`)
    }
    return resolved
  }

  const graph: ImportGraph = new Map()
  for (const module of modules) {
    const code = fs.readFileSync(path.join(packageDir, module), 'utf8')
    const imports = new Map<string, number>()
    for (const {request, start} of getValueImports(module, code)) {
      const target = resolve(module, request)
      if (target && !imports.has(target)) {
        imports.set(target, code.slice(0, start).split('\n').length)
      }
    }
    graph.set(module, imports)
  }
  return graph
}

/** The shortest chain of imports from one module to another, both included */
function findImportChain(graph: ImportGraph, from: string, to: string): string[] | undefined {
  const chains = [[from]]
  const seen = new Set([from])
  for (const chain of chains) {
    const module = chain[chain.length - 1]
    if (module === to) return chain
    for (const imported of graph.get(module)?.keys() ?? []) {
      if (seen.has(imported)) continue
      seen.add(imported)
      chains.push([...chain, imported])
    }
  }
  return undefined
}

/**
 * Walks the graph depth first. An import of a module that is still being walked closes a cycle, and
 * every graph with a cycle has at least one. Returns the shortest cycle through each such import.
 */
function findCycles(graph: ImportGraph): string[][] {
  const cycles: string[][] = []
  const state = new Map<string, 'walking' | 'done'>()
  const walk = (module: string) => {
    state.set(module, 'walking')
    for (const imported of graph.get(module)?.keys() ?? []) {
      if (state.get(imported) === 'walking') {
        cycles.push([module, ...(findImportChain(graph, imported, module) ?? [])])
      } else if (!state.has(imported)) {
        walk(imported)
      }
    }
    state.set(module, 'done')
  }
  for (const module of graph.keys()) if (!state.has(module)) walk(module)
  return cycles.toSorted((a, b) => a.length - b.length)
}

function formatCycle(graph: ImportGraph, cycle: string[]): string {
  return cycle
    .map((module, index) => {
      const line = graph.get(module)?.get(cycle[index + 1])
      return line ? `${module}:${line}` : module
    })
    .join('\n  → ')
}

it('has no circular imports', {timeout: 60_000}, () => {
  const graph = createImportGraph()

  const isKnownCycle =
    graph.get(KNOWN_CYCLE.from)?.delete(KNOWN_CYCLE.to) &&
    findImportChain(graph, KNOWN_CYCLE.to, KNOWN_CYCLE.from) !== undefined
  expect(
    isKnownCycle,
    'The known cycle is gone. Delete KNOWN_CYCLE from this test, and the `import/no-cycle` override.',
  ).toBe(true)

  const cycles = findCycles(graph)
  if (cycles.length === 0) return
  const shown = cycles.slice(0, 5).map((cycle) => `  ${formatCycle(graph, cycle)}`)
  expect.fail(
    [
      `Found ${cycles.length} circular import(s) in packages/sanity, the shortest first:`,
      ...shown,
      'Move what the modules share into a module of its own, or import it with `import {type …}` or a dynamic `import()`.',
    ].join('\n\n'),
  )
})
