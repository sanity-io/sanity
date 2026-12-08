/**
 * Fails when `--tag` of any published workspace package already points at a greater version
 * than `--version`. Used before `pnpm publish --tag`, which would otherwise move the tag onto
 * the older version when a failed release is re-run after a newer one has already taken the tag.
 *
 * Usage: pnpm --silent tsx scripts/assertDistTagNotNewer.ts --version <version> --tag <dist-tag>
 */
import {parseArgs} from 'node:util'

import semver from 'semver'

import readPackages from './utils/readPackages'

const REGISTRY = 'https://registry.npmjs.org'

const {values} = parseArgs({
  options: {
    version: {type: 'string'},
    tag: {type: 'string'},
  },
})

const version = values.version
const tag = values.tag

if (!version || !semver.valid(version)) {
  throw new Error(`Invalid --version: ${version}`)
}
if (!tag) {
  throw new Error('Missing --tag')
}

async function readDistTags(name: string): Promise<Record<string, string>> {
  const response = await fetch(`${REGISTRY}/-/package/${name.replace('/', '%2F')}/dist-tags`, {
    headers: {'cache-control': 'no-cache'},
  })
  if (response.status === 404) return {}
  if (!response.ok) {
    throw new Error(`Failed to read dist-tags for ${name}: HTTP ${response.status}`)
  }
  return (await response.json()) as Record<string, string>
}

const names = readPackages()
  .filter((pkg) => !pkg.manifest.private)
  .map((pkg) => {
    const name = pkg.manifest.name
    if (typeof name !== 'string' || !name) {
      throw new Error(`Package at ${pkg.relativeDir} is missing a name`)
    }
    return name
  })

for (const name of names) {
  const current = (await readDistTags(name))[tag]
  // A re-run of an older release must not take the tag back from a newer one
  if (current && semver.valid(current) && semver.gt(current, version)) {
    throw new Error(
      `${tag} of ${name} is already on the newer ${current}, so ${version} is not published`,
    )
  }
}
