/**
 * The first stable v6 release that exports each name at each `sanity` entry, for the "available
 * from" version of the v6 to v7 export changes report (`v6Since`) and for the plugin-kit linter,
 * which computes the `sanity` version a plugin needs from the entries and names it imports.
 *
 * The facts are `v6-first-available.json`, checked in and generated from npm and the v6 branch, so
 * nothing the report or its tests read depends on a live lookup:
 *
 *   pnpm --filter @repo/test-dts-exports generate:v6-first-available
 *
 * The script reads every stable `sanity@6` release on npm, back to 6.0.0, with the `.d.ts` of each
 * entry, and takes the lowest version that exports a name the v6 branch exports now. A name that
 * no published release exports is filed under `planned`, the next release of the v6 branch. Run
 * it again after each v6 release: when 6.28.0 ships, its names stay under 6.28.0 and the version
 * becomes a published one, and `planned` becomes 6.29.0.
 */
import fs from 'node:fs'
import path from 'node:path'

import {REPO_ROOT} from '../export-rules/check'

export const AVAILABILITY_PATH = path.join(
  REPO_ROOT,
  'packages/@repo/test-dts-exports/export-changes/v6-first-available.json',
)
export const GENERATE_AVAILABILITY_COMMAND =
  'pnpm --filter @repo/test-dts-exports generate:v6-first-available'

/** Entry import path (`sanity/structure`) → release → the names it first exports in that release. */
export type FirstAvailable = Record<string, Record<string, string[]>>

export interface AvailabilitySnapshot {
  generatedBy: string
  /** The v6 branch the names were read from. */
  v6: string
  /** The newest stable release the snapshot was read from. */
  publishedThrough: string
  /**
   * The release the v6 branch ships next. Names under it are on the v6 branch and in no stable
   * release yet.
   */
  planned: string
  firstAvailable: FirstAvailable
}

export function readAvailability(): AvailabilitySnapshot {
  return JSON.parse(fs.readFileSync(AVAILABILITY_PATH, 'utf8'))
}

/** `name` → release, for the lookups a report makes many times. */
export function indexAvailability(
  snapshot: AvailabilitySnapshot,
): ReadonlyMap<string, ReadonlyMap<string, string>> {
  return new Map(
    Object.entries(snapshot.firstAvailable).map(([entry, byRelease]) => [
      entry,
      new Map(
        Object.entries(byRelease).flatMap(([release, names]) =>
          names.map((name) => [name, release] as const),
        ),
      ),
    ]),
  )
}
