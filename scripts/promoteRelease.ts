/**
 * Promotes a release that a release workflow published under its holding dist-tag,
 * `pending-<tag>`. npm scans every new version before it can be installed, and the packages of a
 * release do not become installable together, so this waits until every published package of the
 * release is installable, checks that the published packages install together, and only then
 * moves `--tag` onto them and drops the holding tag. Each channel has its own holding tag, since
 * the release workflows of different channels can run at the same time.
 *
 * A version passes once it is in the public install metadata with a downloadable tarball, which
 * npm withholds until the scan has passed. These reads need no token. Failed reads are retried
 * until the deadline and never pass. A version that npm blocks or holds for review never becomes
 * installable, so it fails the run at the timeout rather than at once.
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

import {type DistTagRegistry, moveDistTags} from './utils/moveDistTags'
import readPackages from './utils/readPackages'

// Keep in sync with the `--tag` the release workflows publish with
const holdingTagFor = (tag: string) => `pending-${tag}`
const REGISTRY = 'https://registry.npmjs.org'
const POLL_INTERVAL_MS = 15 * 1000

interface Spec {
  name: string
  version: string
}

function escapeName(name: string): string {
  return name.replace('/', '%2F')
}

async function errorText(response: Response): Promise<string> {
  const text = await response.text().catch(() => '')
  return `HTTP ${response.status}${text ? `: ${text.slice(0, 200)}` : ''}`
}

// Resolves to why the version is not installable yet, or to null once it is
async function notInstallableReason({name, version}: Spec): Promise<string | null> {
  try {
    const response = await fetch(`${REGISTRY}/${escapeName(name)}`, {
      headers: {'accept': 'application/vnd.npm.install-v1+json', 'cache-control': 'no-cache'},
    })
    if (!response.ok) return await errorText(response)

    const packument = (await response.json()) as {
      versions?: Record<string, {dist?: {tarball?: string}}>
    }
    const tarball = packument.versions?.[version]?.dist?.tarball
    if (!tarball) return 'not in the install metadata yet'

    const download = await fetch(tarball, {method: 'HEAD'})
    if (!download.ok) return `tarball answers HTTP ${download.status}`
    return null
  } catch (error) {
    return `request failed: ${String(error)}`
  }
}

async function waitUntilInstallable(specs: Spec[], timeoutMinutes: number): Promise<void> {
  const startedAt = Date.now()
  const lastReason = new Map<string, string>()
  let pending = specs

  for (;;) {
    const results = await Promise.all(
      pending.map(async (spec) => ({spec, reason: await notInstallableReason(spec)})),
    )
    const stillPending: Spec[] = []

    for (const {spec, reason} of results) {
      const label = `${spec.name}@${spec.version}`
      if (reason === null) {
        console.log(`✅ ${label} is installable`)
        continue
      }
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

// No npm token reaches a child process: the dist-tag moves authenticate through OIDC only
function childEnv(): NodeJS.ProcessEnv {
  const {NPM_TOKEN: _npm, NODE_AUTH_TOKEN: _node, ...env} = process.env
  return env
}

// No stdin, so a prompt (an OTP when OIDC is rejected, say) fails instead of waiting in CI
function run(command: string, args: string[], cwd?: string): void {
  const result = spawnSync(command, args, {
    cwd,
    env: childEnv(),
    stdio: ['ignore', 'inherit', 'inherit'],
  })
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
        '--no-frozen-lockfile',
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

function pnpmDistTags(dryRun: boolean): DistTagRegistry {
  const exec = async (args: string[]) => {
    if (dryRun) console.log(`[dry run] would run: pnpm ${args.join(' ')}`)
    else run('pnpm', args)
  }
  return {
    read: readDistTags,
    add: (name, version, tag) => exec(['dist-tag', 'add', `${name}@${version}`, tag]),
    remove: (name, tag) => exec(['dist-tag', 'rm', name, tag]),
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
  if (!tag || tag.startsWith('pending')) {
    throw new Error(`--tag must name the dist-tag to promote to, got ${tag}`)
  }

  const names =
    values.packages?.split(/\s+/).filter(Boolean) ??
    readPackages()
      .filter((pkg) => !pkg.manifest.private)
      .map((pkg) => pkg.manifest.name)
  if (names.length === 0) throw new Error('No packages to promote')
  const specs = names.map((name): Spec => ({name, version}))

  console.log(
    `Promoting ${specs.length} packages at ${version} to ${tag}${dryRun ? ' (dry run)' : ''}`,
  )

  if (!(timeoutMinutes > 0)) {
    throw new Error(`--timeout-minutes must be a positive number, got ${values['timeout-minutes']}`)
  }

  await waitUntilInstallable(specs, timeoutMinutes)
  checkCleanInstall(specs)
  await moveDistTags({
    names: specs.map((spec) => spec.name),
    version,
    tag,
    holdingTag: holdingTagFor(tag),
    registry: pnpmDistTags(dryRun),
  })
  console.log(dryRun ? '✅ Dry run finished, no dist-tag was changed' : `✅ Promoted to ${tag}`)
}

main().catch((error: unknown) => {
  console.error(`::error::${error instanceof Error ? error.message : String(error)}`)
  process.exitCode = 1
})
