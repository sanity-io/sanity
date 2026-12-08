import {execFile} from 'node:child_process'
import {setTimeout as sleep} from 'node:timers/promises'
import {promisify} from 'node:util'
import {gunzipSync} from 'node:zlib'

const execFileAsync = promisify(execFile)

const REGISTRY = 'https://registry.npmjs.org/sanity'
/** The staging module CDN, which the release workflows upload to and staging studios load from. */
export const MODULES_HOST = 'https://sanity-cdn.work'
const POLL_MS = 30_000

/** The npm dist-tags the prerelease workflows publish to, and the workflow behind each. */
export const RELEASE_WORKFLOWS = {
  'next': 'release-next.yml',
  'next-major': 'release-next-major.yml',
} as const

export type ReleaseTag = keyof typeof RELEASE_WORKFLOWS

export function isReleaseTag(value: string): value is ReleaseTag {
  return Object.hasOwn(RELEASE_WORKFLOWS, value)
}

export interface PublishedVersion {
  /** The `sanity` version published from `sha`, as the import map of an auto-updating studio pins it. */
  version: string
  /** The commit it was published from: the requested one, or a later one on the same branch. */
  sha: string
}

async function git(repoRoot: string, args: string[]): Promise<string> {
  const {stdout} = await execFileAsync('git', args, {cwd: repoRoot})
  return stdout.trim()
}

async function isAncestor(repoRoot: string, ancestor: string, sha: string): Promise<boolean> {
  try {
    await git(repoRoot, ['merge-base', '--is-ancestor', ancestor, sha])
    return true
  } catch (error) {
    // Exit code 1 means "not an ancestor"; anything else (a missing commit) is a real failure.
    if ((error as {code?: unknown}).code === 1) return false
    throw error
  }
}

interface Manifest {
  dist: {tarball: string}
  gitHead?: string
  version: string
}

/** The `sanity` manifest for a version or dist-tag; `null` when npm has no such version. */
async function manifest(spec: string): Promise<Manifest | null> {
  const response = await fetch(`${REGISTRY}/${encodeURIComponent(spec)}`)
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`npm answered ${response.status} for sanity@${spec}`)
  return (await response.json()) as Manifest
}

/** `git describe` the way the release workflows count commits: first-parent, `v*` tags only. */
async function describe(repoRoot: string, sha: string): Promise<{base: string; count: number}> {
  const described = await git(repoRoot, [
    'describe',
    '--tags',
    '--long',
    '--first-parent',
    '--match',
    'v*',
    sha,
  ])
  const match = /^v(.+)-(\d+)-g[0-9a-f]+$/.exec(described)
  if (!match) throw new Error(`Cannot read "${described}" as <tag>-<count>-g<sha>`)
  return {base: match[1], count: Number(match[2])}
}

const buildCommits = new Map<string, Promise<string>>()

/**
 * `release-next.yml` versions a build `<version>+<short sha>`. npm drops that build metadata
 * from the manifest, but the published files keep the full version string, so the commit is read
 * from the tarball, once per version.
 */
function buildCommit(published: Manifest): Promise<string> {
  let commit = buildCommits.get(published.version)
  if (!commit) {
    commit = (async () => {
      const response = await fetch(published.dist.tarball)
      if (!response.ok) throw new Error(`GET ${published.dist.tarball} answered ${response.status}`)
      const files = gunzipSync(new Uint8Array(await response.arrayBuffer())).toString('latin1')
      const version = published.version.replaceAll('.', '\\.')
      const match = new RegExp(`${version}\\+([0-9a-f]{7,40})`).exec(files)
      if (!match) throw new Error(`sanity@${published.version} names no commit (+<sha>)`)
      return match[1]
    })()
    buildCommits.set(published.version, commit)
  }
  return commit
}

/** `release-next.yml` publishes `main` and records the commit only in the version's build metadata. */
async function findNext(repoRoot: string, sha: string): Promise<PublishedVersion | null> {
  // Tags too: `describe` needs the latest release tag, and a fetch of a branch may skip it.
  await git(repoRoot, ['fetch', '--quiet', '--tags', 'origin', 'main'])
  // A release commit is published as the release itself, which `next` never serves.
  const own = await describe(repoRoot, sha)
  if (own.count === 0) return (await manifest(own.base)) ? {sha, version: own.base} : null

  const published = await manifest('next')
  if (!published) return null
  const publishedSha = await git(repoRoot, [
    'rev-parse',
    '--verify',
    `${await buildCommit(published)}^{commit}`,
  ])
  return publishedSha === sha || (await isAncestor(repoRoot, sha, publishedSha))
    ? {sha: publishedSha, version: published.version}
    : null
}

/** `release-next-major.yml` records the commit it published from as `gitHead`. */
async function findNextMajor(repoRoot: string, sha: string): Promise<PublishedVersion | null> {
  const published = await manifest('next-major')
  if (!published?.gitHead) return null
  if (published.gitHead === sha) return {sha, version: published.version}
  await git(repoRoot, ['fetch', '--quiet', 'origin', published.gitHead])
  return (await isAncestor(repoRoot, sha, published.gitHead))
    ? {sha: published.gitHead, version: published.version}
    : null
}

/**
 * The version the module CDN resolves for `^version` right now, which is what an auto-updating
 * studio pinned to `version` loads; `null` while the CDN has nothing for it.
 */
export async function servedVersion(version: string): Promise<string | null> {
  const timestamp = Math.floor(Date.now() / 1000)
  const response = await fetch(
    `${MODULES_HOST}/v1/modules/sanity/default/${encodeURIComponent(`^${version}`)}/t${timestamp}`,
    {method: 'HEAD', redirect: 'manual'},
  )
  if (response.status === 404) return null
  if (response.status >= 400) throw new Error(`The module CDN answered ${response.status}`)
  // The header `sanity build` reads for the same check; without it the answer is unknown, not empty.
  const resolved = response.headers.get('x-resolved-version')
  if (!resolved) throw new Error(`The module CDN sent no x-resolved-version for ^${version}`)
  return resolved
}

export interface WaitForReleaseOptions {
  label: string
  ref: string
  repoRoot: string
  sha: string
  tag: ReleaseTag
  /** When to stop waiting for the release to show up (`Date.now()` time); a past one checks once. */
  deadline: number
  /**
   * The release to wait for, when the caller knows it (the workflow reads it from the release
   * run): its exact version and the commit it was built from. npm serves a dist-tag move later
   * than the version itself, so this skips the dist-tag lookup.
   */
  published?: {commit: string; version: string}
}

/** The full sha of `commit`, fetching it first when the checkout does not have it yet. */
async function resolveCommit(repoRoot: string, commit: string): Promise<string> {
  try {
    return await git(repoRoot, ['rev-parse', '--verify', `${commit}^{commit}`])
  } catch {
    await git(repoRoot, ['fetch', '--quiet', 'origin', 'main', 'next-major'])
    return git(repoRoot, ['rev-parse', '--verify', `${commit}^{commit}`])
  }
}

/**
 * Waits until `tag` serves `sha` (or a later commit of the same branch) on npm and on the module
 * CDN, so the bench measures that commit the way deployed studios load it. It fetches into
 * `repoRoot`, so wait for one side at a time: concurrent fetches into one repository can fail on
 * its ref locks.
 */
export async function waitForRelease(options: WaitForReleaseOptions): Promise<PublishedVersion> {
  const {deadline, label, ref, repoRoot, sha, tag} = options
  const known = options.published && {
    sha: await resolveCommit(repoRoot, options.published.commit),
    version: options.published.version,
  }
  for (;;) {
    const published = known
      ? // oxlint-disable-next-line no-await-in-loop -- polls until the release shows up
        (await manifest(known.version)) && known
      : // oxlint-disable-next-line no-await-in-loop -- polls until the release shows up
        await (tag === 'next' ? findNext(repoRoot, sha) : findNextMajor(repoRoot, sha))
    // oxlint-disable-next-line no-await-in-loop -- polls until the release shows up
    if (published && (await servedVersion(published.version))) {
      console.log(`${label}: sanity@${published.version} (${tag}) from ${published.sha}`)
      return published
    }
    if (Date.now() >= deadline) {
      if (known) {
        throw new Error(
          `${label}: npm and the module CDN do not serve sanity@${known.version} (from ${known.sha}) yet.`,
        )
      }
      throw new Error(
        `${label}: sanity@${tag} does not serve ${ref} (${sha}) yet${published ? ` (npm has ${published.version}, the module CDN does not)` : ''}. ` +
          `Publish it with \`gh workflow run ${RELEASE_WORKFLOWS[tag]} -R sanity-io/sanity --ref main\`, ` +
          'or pass --wait-for-release <minutes> to wait for a release in progress.',
      )
    }
    console.log(
      known
        ? `${label}: waiting for npm and the module CDN to serve sanity@${known.version}`
        : `${label}: waiting for sanity@${tag} to serve ${sha.slice(0, 10)}`,
    )
    // oxlint-disable-next-line no-await-in-loop -- polls until the release shows up
    await sleep(POLL_MS)
  }
}
