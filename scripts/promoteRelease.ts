/**
 * Promotes a release that the release workflows published under the `pending` dist-tag. npm
 * scans every new version before it can be installed and the scans finish in any order, so this
 * waits until every published package of the release has passed, checks that the published
 * packages install together, and only then moves `--tag` onto them and drops `pending`.
 *
 * The scan gate has two modes, set with the NPM_SCAN_GATE repository variable. Neither is ever
 * used as a fallback for the other:
 *
 * - `status-endpoint` reads each version's lifecycle status from npm's registry API
 *   (getPackageVersionStatus in https://api-docs.npmjs.com/) with the NPM_STATUS_TOKEN secret,
 *   and passes only on `published`. A missing or rejected token and a 403 (status not enabled
 *   for the package) fail the run. Other errors are retried until the deadline and never pass.
 * - `registry-read` needs no token and passes once the exact version is in the public install
 *   metadata with a downloadable tarball, which npm withholds until the scan has passed.
 *
 * `blocked`, `deleted`, `staged` and any other status never pass.
 *
 * Usage: pnpm --silent tsx scripts/promoteRelease.ts --version <version> --tag <dist-tag>
 *   [--packages "<name> <name>…"] [--timeout-minutes 30] [--dry-run]
 * `--packages` defaults to the workspace's published packages.
 * `--dry-run` runs every check and prints the dist-tag commands instead of running them.
 */
import {spawnSync} from 'node:child_process'
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import process from 'node:process'
import {setTimeout as sleep} from 'node:timers/promises'
import {parseArgs} from 'node:util'

import semver from 'semver'

import readPackages from './utils/readPackages'

// Keep in sync with the `--tag` the release workflows publish with
const HOLDING_TAG = 'pending'
// Moved last so its dist-tag only updates once every other package is already on the target tag:
// the scheduled release workflows inspect `sanity` to tell whether promotion finished.
const COMPLETION_PACKAGE = 'sanity'
const REGISTRY = 'https://registry.npmjs.org'
const POLL_INTERVAL_MS = 15 * 1000
// The status endpoint answers 404 both for a version it does not know yet and for a token that
// cannot read the package, so a 404 that outlasts this window fails the run
const NOT_FOUND_GRACE_MS = 2 * 60 * 1000

const MODES = ['status-endpoint', 'registry-read'] as const
type Mode = (typeof MODES)[number]

interface Spec {
  name: string
  version: string
}

type Check =
  | {state: 'published'}
  | {state: 'waiting'; reason: string}
  | {state: 'not-found'}
  | {state: 'rejected'; reason: string}

function escapeName(name: string): string {
  return name.replace('/', '%2F')
}

async function errorText(response: Response): Promise<string> {
  const text = await response.text().catch(() => '')
  return `HTTP ${response.status}${text ? `: ${text.slice(0, 200)}` : ''}`
}

async function checkStatusEndpoint({name, version}: Spec, token: string): Promise<Check> {
  let response: Response
  try {
    response = await fetch(`${REGISTRY}/-/package/${escapeName(name)}/version/${version}/status`, {
      headers: {authorization: `Bearer ${token}`},
    })
  } catch (error) {
    return {state: 'waiting', reason: `request failed: ${String(error)}`}
  }

  if (response.status === 200) {
    const {status} = (await response.json()) as {status?: unknown}
    if (status === 'published') return {state: 'published'}
    if (status === 'validating') return {state: 'waiting', reason: 'validating'}
    return {state: 'rejected', reason: `status is ${JSON.stringify(status)}`}
  }
  if (response.status === 401) {
    return {
      state: 'rejected',
      reason: `NPM_STATUS_TOKEN was rejected (${await errorText(response)})`,
    }
  }
  if (response.status === 403) {
    return {
      state: 'rejected',
      reason: `the status endpoint is not enabled for this package (${await errorText(response)})`,
    }
  }
  if (response.status === 404) return {state: 'not-found'}
  if (response.status >= 400 && response.status < 500 && response.status !== 429) {
    return {state: 'rejected', reason: await errorText(response)}
  }
  return {state: 'waiting', reason: await errorText(response)}
}

async function checkRegistryRead({name, version}: Spec): Promise<Check> {
  try {
    const response = await fetch(`${REGISTRY}/${escapeName(name)}`, {
      headers: {'accept': 'application/vnd.npm.install-v1+json', 'cache-control': 'no-cache'},
    })
    if (!response.ok) return {state: 'waiting', reason: await errorText(response)}

    const packument = (await response.json()) as {
      versions?: Record<string, {dist?: {tarball?: string}}>
    }
    const tarball = packument.versions?.[version]?.dist?.tarball
    if (!tarball) return {state: 'waiting', reason: 'not in the install metadata yet'}

    const download = await fetch(tarball, {method: 'HEAD'})
    if (!download.ok) return {state: 'waiting', reason: `tarball answers HTTP ${download.status}`}
    return {state: 'published'}
  } catch (error) {
    return {state: 'waiting', reason: `request failed: ${String(error)}`}
  }
}

async function waitForScans(
  specs: Spec[],
  check: (spec: Spec) => Promise<Check>,
  timeoutMinutes: number,
): Promise<void> {
  const startedAt = Date.now()
  const lastReason = new Map<string, string>()
  let pending = specs

  for (;;) {
    const results = await Promise.all(
      pending.map(async (spec) => ({spec, result: await check(spec)})),
    )
    const stillPending: Spec[] = []

    for (const {spec, result} of results) {
      const label = `${spec.name}@${spec.version}`
      if (result.state === 'published') {
        console.log(`✅ ${label} is published`)
        continue
      }
      if (result.state === 'rejected') {
        throw new Error(`${label} cannot be promoted: ${result.reason}`)
      }
      if (result.state === 'not-found' && Date.now() - startedAt > NOT_FOUND_GRACE_MS) {
        throw new Error(
          `${label} is still unknown to the status endpoint: it was never published, or NPM_STATUS_TOKEN cannot read it`,
        )
      }
      const reason = result.state === 'not-found' ? 'not found yet' : result.reason
      if (lastReason.get(label) !== reason) console.log(`⏳ ${label}: ${reason}`)
      lastReason.set(label, reason)
      stillPending.push(spec)
    }

    if (stillPending.length === 0) return
    if (Date.now() - startedAt >= timeoutMinutes * 60_000) {
      throw new Error(
        `Timed out after ${timeoutMinutes} minutes waiting for: ${stillPending.map((s) => `${s.name}@${s.version}`).join(', ')}`,
      )
    }
    pending = stillPending
    await sleep(POLL_INTERVAL_MS)
  }
}

// The tokens never reach a child process: the dist-tag moves authenticate through OIDC only
function childEnv(): NodeJS.ProcessEnv {
  const {NPM_STATUS_TOKEN: _status, NPM_TOKEN: _npm, NODE_AUTH_TOKEN: _node, ...env} = process.env
  return env
}

function run(command: string, args: string[], cwd?: string): void {
  const result = spawnSync(command, args, {cwd, env: childEnv(), stdio: 'inherit'})
  if (result.status !== 0) {
    throw new Error(
      `\`${command} ${args.join(' ')}\` exited with ${result.status ?? result.signal}`,
    )
  }
}

// Installs the release as a consumer would, from the registry into an empty project and store,
// so a missing or unresolvable package fails here rather than for users once the tag has moved
function checkCleanInstall(specs: Spec[]): void {
  const dir = mkdtempSync(join(tmpdir(), 'release-install-check-'))
  try {
    const dependencies = Object.fromEntries(specs.map(({name, version}) => [name, version]))
    writeFileSync(
      join(dir, 'package.json'),
      `${JSON.stringify({name: 'release-install-check', private: true, dependencies}, null, 2)}\n`,
    )
    run(
      'pnpm',
      [
        'install',
        '--ignore-scripts',
        '--config.minimum-release-age=0',
        `--store-dir=${join(dir, 'store')}`,
        `--config.cache-dir=${join(dir, 'cache')}`,
        '--reporter=append-only',
      ],
      dir,
    )
    console.log(`✅ ${specs.length} packages install together from the registry`)
  } finally {
    rmSync(dir, {recursive: true, force: true})
  }
}

async function readDistTags(name: string): Promise<Record<string, string>> {
  const response = await fetch(`${REGISTRY}/-/package/${escapeName(name)}/dist-tags`, {
    headers: {'cache-control': 'no-cache'},
  })
  if (!response.ok)
    throw new Error(`Reading the dist-tags of ${name} failed: ${await errorText(response)}`)
  return (await response.json()) as Record<string, string>
}

async function moveTags(specs: Spec[], tag: string, dryRun: boolean): Promise<void> {
  const exec = (args: string[]) => {
    if (dryRun) console.log(`[dry run] would run: pnpm ${args.join(' ')}`)
    else run('pnpm', args)
  }

  const tagsBefore = new Map<string, Record<string, string>>()
  for (const spec of specs) {
    const tags = await readDistTags(spec.name)
    tagsBefore.set(spec.name, tags)
    const current = tags[tag]
    // A re-run of an older release must not take the tag back from a newer one
    if (current && semver.valid(current) && semver.gt(current, spec.version)) {
      throw new Error(
        `${tag} of ${spec.name} is already on the newer ${current}, so ${spec.version} is not promoted`,
      )
    }
  }

  // Move `sanity` last so an interrupted run leaves its dist-tag on the previous release and
  // the next scheduled run finishes the remaining packages.
  const ordered = [
    ...specs.filter((spec) => spec.name !== COMPLETION_PACKAGE),
    ...specs.filter((spec) => spec.name === COMPLETION_PACKAGE),
  ]

  for (const spec of ordered) {
    const current = tagsBefore.get(spec.name)?.[tag]
    if (current === spec.version) {
      console.log(`${spec.name}@${spec.version} is already on ${tag}`)
      continue
    }
    console.log(`Moving ${tag} of ${spec.name} from ${current ?? 'nothing'} to ${spec.version}`)
    exec(['dist-tag', 'add', `${spec.name}@${spec.version}`, tag])
  }

  for (const spec of ordered) {
    if (tagsBefore.get(spec.name)?.[HOLDING_TAG] !== spec.version) continue
    try {
      exec(['dist-tag', 'rm', spec.name, HOLDING_TAG])
    } catch (error) {
      console.warn(`Warning: could not remove ${HOLDING_TAG} from ${spec.name}: ${String(error)}`)
    }
  }
}

async function main(): Promise<void> {
  const {values} = parseArgs({
    options: {
      'version': {type: 'string'},
      'tag': {type: 'string'},
      'packages': {type: 'string'},
      'timeout-minutes': {type: 'string', default: '30'},
      'dry-run': {type: 'boolean', default: false},
    },
  })
  const {version, tag} = values
  const dryRun = values['dry-run']
  const timeoutMinutes = Number(values['timeout-minutes'])

  if (!version || semver.valid(version) !== version || version.includes('+')) {
    throw new Error(`--version must be an exact version without build metadata, got ${version}`)
  }
  if (!tag || tag === HOLDING_TAG) {
    throw new Error(`--tag must name the dist-tag to promote to, got ${tag}`)
  }

  const mode = process.env.NPM_SCAN_GATE as Mode | undefined
  if (!mode || !MODES.includes(mode)) {
    throw new Error(
      `Set the NPM_SCAN_GATE repository variable to ${MODES.map((m) => `"${m}"`).join(' or ')} (got ${JSON.stringify(mode ?? '')})`,
    )
  }
  const token = process.env.NPM_STATUS_TOKEN
  if (mode === 'status-endpoint' && !token) {
    throw new Error('NPM_SCAN_GATE is "status-endpoint" but the NPM_STATUS_TOKEN secret is not set')
  }

  const names =
    values.packages?.split(/\s+/).filter(Boolean) ??
    readPackages()
      .filter((pkg) => !pkg.manifest.private)
      .map((pkg) => pkg.manifest.name)
  if (names.length === 0) throw new Error('No packages to promote')
  const specs = names.map((name): Spec => ({name, version}))

  console.log(
    mode === 'status-endpoint'
      ? `Scan gate: npm's version status endpoint, promoting only on "published"`
      : `Scan gate: public registry reads, promoting once each exact version is installable`,
  )
  console.log(
    `Promoting ${specs.length} packages at ${version} to ${tag}${dryRun ? ' (dry run)' : ''}`,
  )

  if (!(timeoutMinutes > 0)) {
    throw new Error(`--timeout-minutes must be a positive number, got ${values['timeout-minutes']}`)
  }

  await waitForScans(
    specs,
    (spec) =>
      mode === 'status-endpoint' && token
        ? checkStatusEndpoint(spec, token)
        : checkRegistryRead(spec),
    timeoutMinutes,
  )
  checkCleanInstall(specs)
  await moveTags(specs, tag, dryRun)
  console.log(dryRun ? '✅ Dry run finished, no dist-tag was changed' : `✅ Promoted to ${tag}`)
}

main().catch((error: unknown) => {
  console.error(`::error::${error instanceof Error ? error.message : String(error)}`)
  process.exitCode = 1
})
