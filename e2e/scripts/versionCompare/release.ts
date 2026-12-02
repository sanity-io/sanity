import {execFile} from 'node:child_process'
import {setTimeout as sleep} from 'node:timers/promises'
import {promisify} from 'node:util'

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

/** The `sanity` manifest for a version or dist-tag; `null` when npm has no such version. */
async function manifest(spec: string): Promise<{version: string; gitHead?: string} | null> {
  const response = await fetch(`${REGISTRY}/${encodeURIComponent(spec)}`)
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`npm answered ${response.status} for sanity@${spec}`)
  return (await response.json()) as {version: string; gitHead?: string}
}

/** Orders two `major.minor.patch` versions without prerelease parts. */
export function compareReleases(a: string, b: string): number {
  const [left, right] = [a, b].map((version) => version.split('.').map(Number))
  for (let index = 0; index < 3; index++) {
    const difference = (left[index] ?? 0) - (right[index] ?? 0)
    if (difference !== 0) return difference
  }
  return 0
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

/**
 * `release-next.yml` publishes `main` as `<next version>-next.<n>`, where `n` counts the
 * first-parent commits since the last release tag, and records no commit. So the commit is the
 * `n`th first-parent commit after that tag on `main`.
 */
async function findNext(repoRoot: string, sha: string): Promise<PublishedVersion | null> {
  const own = await describe(repoRoot, sha)
  // A release commit is published as the release itself, which `next` never serves.
  if (own.count === 0) return (await manifest(own.base)) ? {sha, version: own.base} : null

  const published = await manifest('next')
  const counter = published && /^(\d+\.\d+\.\d+)-next\.(\d+)$/.exec(published.version)
  if (!published || !counter) return null
  await git(repoRoot, ['fetch', '--quiet', 'origin', 'main'])
  const main = await describe(repoRoot, 'refs/remotes/origin/main')
  // A `next` cut before the latest release tag counts from the tag before it.
  if (compareReleases(counter[1], main.base) <= 0) return null
  const commits = (
    await git(repoRoot, [
      'rev-list',
      '--first-parent',
      '--reverse',
      `v${main.base}..refs/remotes/origin/main`,
    ])
  ).split('\n')
  const publishedSha = commits[Number(counter[2]) - 1]
  if (!publishedSha) return null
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
}

/**
 * Waits until `tag` serves `sha` (or a later commit of the same branch) on npm and on the module
 * CDN, so the bench measures that commit the way deployed studios load it. It fetches into
 * `repoRoot`, so wait for one side at a time: concurrent fetches into one repository can fail on
 * its ref locks.
 */
export async function waitForRelease(options: WaitForReleaseOptions): Promise<PublishedVersion> {
  const {deadline, label, ref, repoRoot, sha, tag} = options
  for (;;) {
    // oxlint-disable-next-line no-await-in-loop -- polls until the release shows up
    const published = await (tag === 'next'
      ? findNext(repoRoot, sha)
      : findNextMajor(repoRoot, sha))
    // oxlint-disable-next-line no-await-in-loop -- polls until the release shows up
    if (published && (await servedVersion(published.version))) {
      console.log(`${label}: sanity@${published.version} (${tag}) from ${published.sha}`)
      return published
    }
    if (Date.now() >= deadline) {
      throw new Error(
        `${label}: sanity@${tag} does not serve ${ref} (${sha}) yet${published ? ` (npm has ${published.version}, the module CDN does not)` : ''}. ` +
          `Publish it with \`gh workflow run ${RELEASE_WORKFLOWS[tag]} -R sanity-io/sanity --ref main\`, ` +
          'or pass --wait-for-release <minutes> to wait for a release in progress.',
      )
    }
    console.log(`${label}: waiting for sanity@${tag} to serve ${sha.slice(0, 10)}`)
    // oxlint-disable-next-line no-await-in-loop -- polls until the release shows up
    await sleep(POLL_MS)
  }
}
