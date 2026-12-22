/**
 * Writes `v6-first-available.json` (`availability.ts`). Fetch the v6 branch first
 * (`BRANCH_REFS.other` in `export-rules/entries.ts`), then:
 *
 *   pnpm --filter @repo/test-dts-exports generate:v6-first-available
 *
 * Run it after each v6 release, then `generate:v6-v7-export-changes`.
 */
import fs from 'node:fs'

import semver from 'semver'

import {REPO_ROOT} from '../export-rules/check'
import {gitReader, readSourceKinds} from '../export-rules/engine'
import {BRANCH_REFS} from '../export-rules/entries'
import {fetchPackageVersion, readSurface} from '../tombstones/surface.mjs'
import {
  AVAILABILITY_PATH,
  type AvailabilitySnapshot,
  type FirstAvailable,
  GENERATE_AVAILABILITY_COMMAND,
} from './availability'

const entryOf = (subpath: string) =>
  subpath === '.' ? 'sanity' : `sanity/${subpath.replace(/^\.\//, '')}`

/** The stable `sanity@6` releases on npm, oldest first. */
export async function listStableReleases(): Promise<string[]> {
  const response = await fetch('https://registry.npmjs.org/sanity')
  if (!response.ok) throw new Error(`Could not read the versions of sanity: ${response.status}`)
  const {versions} = (await response.json()) as {versions: Record<string, unknown>}
  return Object.keys(versions)
    .filter((version) => semver.major(version) === 6 && semver.prerelease(version) === null)
    .toSorted(semver.compare)
}

/** The names the v6 branch exports now, by entry. */
export function readV6Names(): Map<string, Set<string>> {
  const kinds = readSourceKinds(gitReader(REPO_ROOT, BRANCH_REFS.other), () => true)
  return new Map([...kinds].map(([entry, names]) => [entry, new Set(names.keys())]))
}

/** Builds the snapshot from every stable release, which downloads the ones not cached yet. */
export async function buildAvailability(): Promise<AvailabilitySnapshot> {
  const releases = await listStableReleases()
  const newest = releases.at(-1)!
  const planned = semver.inc(newest, 'minor')!
  const wanted = readV6Names()
  /** entry → name → first release */
  const first = new Map<string, Map<string, string>>()
  for (const release of releases) {
    const surface = readSurface(await fetchPackageVersion(release))
    for (const [subpath, names] of Object.entries(surface)) {
      const entry = entryOf(subpath)
      const target = wanted.get(entry)
      if (!target) continue
      const seen = first.get(entry) ?? new Map<string, string>()
      for (const name of Object.keys(names)) {
        if (target.has(name) && !seen.has(name)) seen.set(name, release)
      }
      first.set(entry, seen)
    }
    console.warn(`read sanity@${release}`)
  }
  const firstAvailable: FirstAvailable = {}
  for (const entry of [...wanted.keys()].toSorted()) {
    const byRelease: Record<string, string[]> = {}
    for (const name of [...wanted.get(entry)!].toSorted()) {
      const release = first.get(entry)?.get(name) ?? planned
      ;(byRelease[release] ??= []).push(name)
    }
    if (Object.keys(byRelease).length === 0) continue
    firstAvailable[entry] = Object.fromEntries(
      Object.entries(byRelease).toSorted(([a], [b]) => semver.compare(a, b)),
    )
  }
  return {
    generatedBy: GENERATE_AVAILABILITY_COMMAND,
    v6: BRANCH_REFS.other,
    publishedThrough: newest,
    planned,
    firstAvailable,
  }
}

async function main() {
  const snapshot = await buildAvailability()
  fs.writeFileSync(AVAILABILITY_PATH, `${JSON.stringify(snapshot, null, 2)}\n`)
  const counts: Record<string, number> = {}
  for (const byRelease of Object.values(snapshot.firstAvailable)) {
    for (const [release, names] of Object.entries(byRelease)) {
      counts[release] = (counts[release] ?? 0) + names.length
    }
  }
  console.log(counts)
}

void main()
