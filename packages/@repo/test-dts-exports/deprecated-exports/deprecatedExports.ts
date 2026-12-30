/**
 * The names each public entry of the built `sanity` exports at runtime and marks `@deprecated`, by
 * entry and sorted. `sanity build` reads them from `sanity/_deprecated-exports.json` (copied from
 * `packages/sanity/src/_exports/deprecatedExports.json` by the build) to report which deprecated
 * exports a studio imports. Type-only exports are left out: a studio's built code never imports
 * them. Build `sanity` first, then:
 *
 *   pnpm --filter @repo/test-dts-exports generate:deprecated-exports
 */
import path from 'node:path'

import {readBuiltPackage, REPO_ROOT} from '../export-rules/check'
import {hasAtRuntime} from '../export-rules/engine'
import {readPackageDeprecations} from '../export-rules/typeOnly'

export const DEPRECATED_EXPORTS_FILE = path.join(
  REPO_ROOT,
  'packages/sanity/src/_exports/deprecatedExports.json',
)

export type DeprecatedExports = Record<string, string[]>

export function readDeprecatedExports(): DeprecatedExports {
  const built = readBuiltPackage()
  const deprecations = readPackageDeprecations(path.join(REPO_ROOT, 'packages/sanity'))
  const result: DeprecatedExports = {}
  for (const entry of [...deprecations.keys()].toSorted()) {
    const builtEntry = built.entries.get(entry)
    if (!builtEntry) continue
    const kinds = new Map(builtEntry.exports.map((info) => [info.name, info.kind]))
    const names = [...deprecations.get(entry)!.keys()]
      .filter((name) => hasAtRuntime(builtEntry.runtime, name) ?? kinds.get(name) === 'value')
      .toSorted()
    if (names.length > 0) result[entry] = names
  }
  return result
}
