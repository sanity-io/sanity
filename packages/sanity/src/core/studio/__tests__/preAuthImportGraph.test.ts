// @vitest-environment node
import {existsSync, readFileSync, statSync} from 'node:fs'
import {dirname, join, relative} from 'node:path'

import {parseSync} from 'vite'
import {expect, it} from 'vitest'

/**
 * Everything `renderStudio` imports statically runs before the user has signed in: config
 * preparation, the auth boundary and the login screens. The form runtime only belongs to the
 * authenticated tree (`AuthenticatedStudio`) and the post-login workspace source resolver
 * (`resolveWorkspaceSource`), which load through dynamic imports. This walks the static,
 * non-type-only imports of the source from `renderStudio` and fails when a `core/form` module
 * becomes reachable, printing the chain that pulls it in.
 */

const SRC_ROOT = join(import.meta.dirname, '../../..')
const ENTRY = join(SRC_ROOT, 'core/studio/renderStudio.tsx')
const EXTENSIONS = ['.ts', '.tsx']

function resolveRelative(from: string, specifier: string): string {
  const base = join(dirname(from), specifier.replace(/\.js$/, ''))
  const candidates = [
    base,
    ...EXTENSIONS.map((ext) => base + ext),
    ...EXTENSIONS.map((ext) => join(base, `index${ext}`)),
  ]
  const match = candidates.find((file) => existsSync(file) && statSync(file).isFile())
  if (!match) throw new Error(`Cannot resolve ${specifier} from ${relative(SRC_ROOT, from)}`)
  return match
}

function staticImports(file: string): string[] {
  if (!EXTENSIONS.some((ext) => file.endsWith(ext))) return []
  const {module, errors} = parseSync(file, readFileSync(file, 'utf8'))
  if (errors.length > 0) throw new Error(`Cannot parse ${relative(SRC_ROOT, file)}`)
  const requests = [
    ...module.staticImports
      .filter((decl) => decl.entries.length === 0 || decl.entries.some((entry) => !entry.isType))
      .map((decl) => decl.moduleRequest.value),
    ...module.staticExports.flatMap((decl) =>
      decl.entries.flatMap((entry) =>
        entry.moduleRequest && !entry.isType ? [entry.moduleRequest.value] : [],
      ),
    ),
  ]
  return [
    ...new Set(
      requests
        .filter((request) => request.startsWith('.'))
        .map((request) => resolveRelative(file, request)),
    ),
  ]
}

/** Maps each statically reachable module to the module that first imported it. */
function staticGraph(entry: string): Map<string, string | null> {
  const importers = new Map<string, string | null>([[entry, null]])
  const queue = [entry]
  for (let file = queue.shift(); file; file = queue.shift()) {
    for (const dep of staticImports(file)) {
      if (importers.has(dep)) continue
      importers.set(dep, file)
      queue.push(dep)
    }
  }
  return importers
}

function importChain(graph: Map<string, string | null>, file: string): string {
  const chain: string[] = []
  for (let cur: string | null | undefined = file; cur; cur = graph.get(cur)) {
    chain.unshift(relative(SRC_ROOT, cur))
  }
  return chain.join(' -> ')
}

it('keeps core/form out of the static import graph of the pre-auth studio', () => {
  const graph = staticGraph(ENTRY)
  const modules = [...graph.keys()].map((file) => relative(SRC_ROOT, file))

  expect(modules).toContain('core/config/prepareConfig.tsx')
  expect(modules).toContain('core/studio/AuthBoundary.tsx')
  expect(modules).not.toContain('core/studio/AuthenticatedStudio.tsx')
  expect(modules).not.toContain('core/config/resolveWorkspaceSource.tsx')

  const formChains = [...graph.keys()]
    .filter((file) => relative(SRC_ROOT, file).startsWith('core/form/'))
    .map((file) => importChain(graph, file))
  expect(formChains).toEqual([])
})
