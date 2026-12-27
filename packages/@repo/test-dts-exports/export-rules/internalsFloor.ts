/**
 * The internals floor: every name v7's internals entry and its subpaths have exported, in
 * `internals-floor.json`, in the format of the internals contract. Plugins import from those
 * paths, so a name stays at its internals path, with the same kind, even when it is also exported
 * from a public entry. `pnpm --filter @repo/test-dts-exports generate:internals-floor` only ever
 * adds names; a name leaves the file by hand, when its code is deleted.
 */
import fs from 'node:fs'
import path from 'node:path'

import {type InternalsContract, type InternalsSurface, toContract} from './contract'

export const FLOOR_PATH = 'packages/@repo/test-dts-exports/export-rules/internals-floor.json'

export function readFloor(repoRoot: string): InternalsContract {
  return JSON.parse(fs.readFileSync(path.join(repoRoot, FLOOR_PATH), 'utf8'))
}

/** Floor names the build no longer exports at their path, or exports only as a type where the floor has a value. */
export function findDroppedInternals(
  floor: InternalsContract,
  internals: InternalsSurface,
): string[] {
  return Object.entries(floor).flatMap(([entry, names]) =>
    Object.entries(names).flatMap(([name, kind]) => {
      const actual = internals.get(entry)?.get(name)
      if (actual === undefined) return [`${entry}: ${name}`]
      return kind === 'value' && actual === 'type' ? [`${entry}: ${name} is only a type now`] : []
    }),
  )
}

/** Names the build's internals export that the floor does not have yet. */
export function findUnrecordedInternals(
  floor: InternalsContract,
  internals: InternalsSurface,
): string[] {
  return [...internals].flatMap(([entry, names]) =>
    [...names.keys()].filter((name) => !floor[entry]?.[name]).map((name) => `${entry}: ${name}`),
  )
}

/** The floor with every name the build's internals export added; a name that was ever a value stays a value. */
export function growFloor(
  floor: InternalsContract,
  internals: InternalsSurface,
): InternalsContract {
  const merged = new Map(
    Object.entries(floor).map(([entry, names]) => [entry, new Map(Object.entries(names))]),
  )
  for (const [entry, names] of internals) {
    const kinds = merged.get(entry) ?? new Map()
    for (const [name, kind] of names) if (kinds.get(name) !== 'value') kinds.set(name, kind)
    merged.set(entry, kinds)
  }
  return toContract(merged)
}
