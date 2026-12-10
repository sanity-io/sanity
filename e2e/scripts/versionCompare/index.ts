/**
 * Compares Sanity Studio v6 (`v6`) with v7 (`main`) the way deployed studios load: one minimal
 * auto-updating studio, built in production mode from each ref and loaded at its root, so
 * `sanity` itself comes from the module CDN. See `README.md` next to this file.
 *
 *   pnpm perf:version-compare --runs 15 --out version-compare.json
 *
 * Each side measures the release its ref was published as (`--v6-tag next` and `--v7-tag next`;
 * for a release commit that is the release itself): the run fails, or waits `--wait-for-release`
 * minutes, until npm and the staging module CDN have it. The studios are served over HTTP/2 with
 * TLS like a CDN does (--http-version 1.1 serves plain HTTP/1.1). Load times are measured under emulated network and CPU conditions
 * (--network, --cpu-throttle; `slow-4g` and `fast-4g` by default), each sample in a fresh context
 * with the HTTP cache off.
 */
import {appendFile, mkdir, writeFile} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'

import {chromium, type Browser} from '@playwright/test'

import {readEnv} from '../../envVars'
import {prepareVersion, resolveSha, type BuiltVersion} from './build'
import {measureRequested, type JsSize, type JsSizeCache} from './bundleSize'
import {takeSample, type ReadyKind} from './measure'
import {
  isReleaseTag,
  MODULES_HOST,
  RELEASE_WORKFLOWS,
  servedVersion,
  waitForRelease,
} from './release'
import {
  compareMetric,
  renderSummary,
  type ComparisonReport,
  type MetricComparison,
  type ProfileResult,
  type VersionInfo,
} from './report'
import {startStaticServer, type HttpVersion} from './server'
import {STUDIO_URL} from './studioConfig'
import {
  isProfileName,
  leastThrottled,
  PROFILES,
  type ProfileName,
  type ThrottleProfile,
} from './throttle'
import {mainThreadTasks, mainThreadTime} from './trace'
import {buildWaterfall, countBytes, type ByteCount, type Waterfall} from './waterfall'

// `pnpm --filter` runs the script from e2e/, so relative paths resolve against where pnpm was run.
const INVOKED_FROM = process.env.INIT_CWD ?? process.cwd()
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
// With HTTP/1.1 the studio is reached at the e2e studio's own origin, which the project allows.
const DEFAULT_PORT = 3339

type Side = 'v6' | 'v7'

/** Both pages load the studio's root: signed out it shows the login screen, signed in no tools. */
const PAGES: ReadyKind[] = ['login', 'root']

function isPage(value: string): value is ReadyKind {
  return (PAGES as string[]).includes(value)
}

const READY_DESCRIPTIONS: Record<ReadyKind, string> = {
  login: 'Root, signed out: navigation to the login screen interactive',
  root: 'Root, signed in: navigation to the "No configured tools" screen',
}

const PAGE_LABELS: Record<ReadyKind, string> = {
  login: 'Root, signed out',
  root: 'Root, signed in',
}

function parseOptions() {
  const {values} = parseArgs({
    options: {
      'cpu-throttle': {type: 'string'},
      'http-version': {default: '2', type: 'string'},
      'network': {default: 'slow-4g,fast-4g', type: 'string'},
      'out': {default: 'version-compare.json', type: 'string'},
      'pages': {default: PAGES.join(','), type: 'string'},
      'port': {default: String(DEFAULT_PORT), type: 'string'},
      'reuse-builds': {default: false, type: 'boolean'},
      'runs': {default: '15', type: 'string'},
      'skip-authenticated': {default: false, type: 'boolean'},
      'trace-dir': {type: 'string'},
      'v6-ref': {default: 'v6', type: 'string'},
      'v6-release': {type: 'string'},
      'v6-tag': {default: 'next', type: 'string'},
      'v7-ref': {default: 'main', type: 'string'},
      'v7-release': {type: 'string'},
      'v7-tag': {default: 'next', type: 'string'},
      'wait-for-release': {default: '0', type: 'string'},
      'work-dir': {default: path.join(os.tmpdir(), 'studio-version-compare'), type: 'string'},
    },
  })
  const runs = Number(values.runs)
  if (!Number.isInteger(runs) || runs < 1) throw new Error('--runs must be a positive integer')
  const waitMinutes = Number(values['wait-for-release'])
  if (!(waitMinutes >= 0)) throw new Error('--wait-for-release must be a number of minutes')
  const v6Tag = values['v6-tag']
  const v7Tag = values['v7-tag']
  if (!isReleaseTag(v6Tag) || !isReleaseTag(v7Tag)) {
    throw new Error(
      `--v6-tag and --v7-tag take one of ${Object.keys(RELEASE_WORKFLOWS).join(', ')}`,
    )
  }
  if (values['http-version'] !== '1.1' && values['http-version'] !== '2') {
    throw new Error('--http-version must be 1.1 or 2')
  }
  const httpVersion: HttpVersion = values['http-version']
  const names = values.network.split(',').map((name) => name.trim())
  const unknown = names.filter((name) => !isProfileName(name))
  if (unknown.length > 0 || names.length === 0) {
    throw new Error(`--network takes a comma separated list of ${Object.keys(PROFILES).join(', ')}`)
  }
  const cpuOverride =
    values['cpu-throttle'] === undefined ? undefined : Number(values['cpu-throttle'])
  if (cpuOverride !== undefined && !(cpuOverride >= 1)) {
    throw new Error('--cpu-throttle must be a number of at least 1')
  }
  const profiles = names.filter(isProfileName).map((name) => {
    const preset: ThrottleProfile = PROFILES[name]
    return {name, throttle: {...preset, cpuThrottle: cpuOverride ?? preset.cpuThrottle}}
  })
  const pages = values.pages.split(',').map((name) => name.trim())
  const unknownPages = pages.filter((name) => !isPage(name))
  if (unknownPages.length > 0 || pages.length === 0) {
    throw new Error(`--pages takes a comma separated list of ${PAGES.join(', ')}`)
  }
  const out = path.resolve(INVOKED_FROM, values.out)
  return {
    httpVersion,
    out,
    pages: PAGES.filter(
      (page) => pages.includes(page) && (page === 'login' || !values['skip-authenticated']),
    ),
    profiles,
    port: Number(values.port),
    reuse: values['reuse-builds'],
    runs,
    skipAuthenticated: values['skip-authenticated'],
    traceDir: values['trace-dir']
      ? path.resolve(INVOKED_FROM, values['trace-dir'])
      : path.join(path.dirname(out), 'version-compare-traces'),
    v6: {published: parseRelease(values['v6-release']), ref: values['v6-ref'], tag: v6Tag},
    v7: {published: parseRelease(values['v7-release']), ref: values['v7-ref'], tag: v7Tag},
    waitMs: waitMinutes * 60_000,
    workDir: path.resolve(INVOKED_FROM, values['work-dir']),
  }
}

/** `--v6-release` / `--v7-release`: `<version>@<commit>`, the release to measure instead of the tag's. */
function parseRelease(value: string | undefined): {commit: string; version: string} | undefined {
  if (!value) return undefined
  const match = /^([^@\s]+)@([0-9a-f]{7,40})$/.exec(value)
  if (!match) throw new Error(`Cannot read "${value}" as <version>@<commit>`)
  return {commit: match[2], version: match[1]}
}

interface NamedProfile {
  name: ProfileName
  throttle: ThrottleProfile
}

async function main(): Promise<void> {
  const options = parseOptions()
  const authenticated = !options.skipAuthenticated
  const projectId = readEnv('SANITY_E2E_PROJECT_ID')
  const dataset = readEnv('SANITY_E2E_DATASET')
  const token = authenticated ? readEnv('SANITY_E2E_SESSION_TOKEN') : undefined
  const sides: Side[] = ['v6', 'v7']

  const refShas = {
    v6: await resolveSha(REPO_ROOT, options.v6.ref),
    v7: await resolveSha(REPO_ROOT, options.v7.ref),
  }
  // One side at a time, since both fetch into the repository, under one deadline for both.
  const deadline = Date.now() + options.waitMs
  const releaseFor = (side: Side) =>
    waitForRelease({
      deadline,
      label: side,
      ref: options[side].ref,
      repoRoot: REPO_ROOT,
      sha: refShas[side],
      published: options[side].published,
      tag: options[side].tag,
    })
  const releases = {v6: await releaseFor('v6'), v7: await releaseFor('v7')}
  const served = {
    v6: new Set([releases.v6.version]),
    v7: new Set([releases.v7.version]),
  }
  const recordServed = async () => {
    for (const side of sides) {
      // oxlint-disable-next-line no-await-in-loop -- two requests, order kept for the log
      const version = await servedVersion(releases[side].version)
      if (version) served[side].add(version)
    }
  }
  await recordServed()

  await mkdir(options.workDir, {recursive: true})
  await mkdir(options.traceDir, {recursive: true})
  const builds = {} as Record<Side, BuiltVersion>
  for (const side of sides) {
    console.log(
      `\n== Building ${side}: sanity@${releases[side].version} from ${releases[side].sha}`,
    )
    // oxlint-disable-next-line no-await-in-loop -- builds share the CPU, so run one at a time
    builds[side] = await prepareVersion({
      repoRoot: REPO_ROOT,
      reuse: options.reuse,
      sha: releases[side].sha,
      studio: {dataset, projectId},
      version: releases[side].version,
      workDir: options.workDir,
    })
  }
  const versionInfo = (side: Side): VersionInfo => ({
    ref: options[side].ref,
    refSha: refShas[side],
    sanityVersion: builds[side].sanityVersion,
    servedVersions: [...served[side]],
    sha: builds[side].sha,
    tag: options[side].tag,
  })

  const server = await startStaticServer({
    certDir: path.join(options.workDir, 'certs'),
    httpVersion: options.httpVersion,
    port: options.port,
  })
  let browser: Browser | undefined
  try {
    browser = await chromium.launch({args: server.browserArgs})
    const launched = browser
    const studioOrigin = new URL(server.url).origin
    // JS each load fetched before ready, for every recorded load of the least throttled profile.
    // Under heavier throttling the modules the studio preloads at boot race the ready point, so
    // one load can count a different set of files than the next.
    const sizeProfile = leastThrottled(options.profiles)
    const pageJs = perPageEmpty<Record<Side, JsSize[]>>(() => ({v6: [], v7: []}))
    const sizeCaches: Record<Side, JsSizeCache> = {v6: new Map(), v7: new Map()}
    const timings = new Map<string, Record<ReadyKind, Record<Side, number[]>>>()
    // JS received before ready, per sample, next to the timings of the same loads.
    const jsBytes = new Map<string, Record<ReadyKind, Record<Side, ByteCount[]>>>()
    const waterfalls = new Map<
      string,
      Partial<Record<ReadyKind, Partial<Record<Side, Waterfall>>>>
    >()
    const perPage = perPageEmpty

    const sample = (kind: ReadyKind, side: Side, profile: NamedProfile, trace: boolean) => {
      server.setRoot(builds[side].distDir)
      return takeSample({
        auth: kind !== 'login' && token ? {projectId, token} : undefined,
        browser: launched,
        kind,
        path: STUDIO_URL,
        throttle: profile.throttle,
        trace,
        url: server.url,
      })
    }

    const measure = async (kind: ReadyKind, side: Side, profile: NamedProfile, record: boolean) => {
      const result = await sample(kind, side, profile, false)
      if (!record) return
      timings.get(profile.name)![kind][side].push(result.readyMs)
      jsBytes.get(profile.name)![kind][side].push(countBytes(result.network.requests, ['js']))
      if (profile.name !== sizeProfile.name) return
      pageJs[kind][side].push(
        await measureRequested({
          cache: sizeCaches[side],
          distDir: builds[side].distDir,
          studioOrigin,
          urls: result.scriptUrls,
        }),
      )
    }

    const traceLoad = async (kind: ReadyKind, side: Side, profile: NamedProfile) => {
      const result = await sample(kind, side, profile, true)
      const name = `${profile.name}-${side}-${kind}`
      const files = {network: `${name}.network.json`, trace: `${name}.trace.json`}
      const {events, window} = result.trace!
      await writeFile(
        path.join(options.traceDir, files.trace),
        JSON.stringify({traceEvents: events}),
      )
      await writeFile(
        path.join(options.traceDir, files.network),
        JSON.stringify({readyMs: result.readyMs, ...result.network}, null, 1),
      )
      const waterfall = buildWaterfall({
        files,
        mainThread: window ? mainThreadTime(events, window) : null,
        path: STUDIO_URL,
        readyMs: result.readyMs,
        requests: result.network.requests,
        tasks: window ? mainThreadTasks(events, window) : [],
      })
      const traced = waterfalls.get(profile.name)!
      traced[kind] = {...traced[kind], [side]: waterfall}
    }

    // One discarded pass per side, metric and profile warms DNS, TLS, the API's own caches and the
    // server's compressed copies. After that the sides alternate within every run, so slow drift
    // of the machine hits both equally.
    const kinds = options.pages
    const tracedKinds = kinds.some((kind) => kind !== 'login')
      ? kinds.filter((kind) => kind !== 'login')
      : kinds
    for (const profile of options.profiles) {
      timings.set(
        profile.name,
        perPage(() => ({v6: [], v7: []})),
      )
      jsBytes.set(
        profile.name,
        perPage(() => ({v6: [], v7: []})),
      )
      waterfalls.set(profile.name, {})
      for (const kind of kinds) {
        for (const side of sides) {
          // oxlint-disable-next-line no-await-in-loop -- samples must not overlap
          await measure(kind, side, profile, false)
        }
        for (let run = 1; run <= options.runs; run++) {
          // The first side flips every run so neither one always goes first.
          for (const side of run % 2 ? sides : sides.toReversed()) {
            // oxlint-disable-next-line no-await-in-loop -- samples must not overlap
            await measure(kind, side, profile, true)
          }
          console.log(`${profile.name} ${kind}: run ${run}/${options.runs}`)
        }
        if (!tracedKinds.includes(kind)) continue
        for (const side of sides) {
          // oxlint-disable-next-line no-await-in-loop -- samples must not overlap
          await traceLoad(kind, side, profile)
        }
        console.log(`${profile.name} ${kind}: traced`)
      }
    }

    await recordServed()

    const metrics: Record<string, MetricComparison> = {}
    for (const kind of kinds) {
      const {v6, v7} = pageJs[kind]
      if (v6.length === 0 || v7.length === 0) continue
      for (const key of ['raw', 'gzip', 'brotli'] as const) {
        metrics[`${kind}Js.${key}`] = compareMetric(
          `${PAGE_LABELS[kind]}: JS downloaded until ready, all origins (${key}, median of ${sizeProfile.name})`,
          'bytes',
          v6.map((size) => size[key]),
          v7.map((size) => size[key]),
        )
      }
    }

    const profiles: Record<string, ProfileResult> = {}
    for (const {name, throttle} of options.profiles) {
      const ready = timings.get(name)!
      const bytes = jsBytes.get(name)!
      const profileMetrics: Record<string, MetricComparison> = {}
      for (const kind of kinds) {
        profileMetrics[`${kind}Ready`] = compareMetric(
          READY_DESCRIPTIONS[kind],
          'ms',
          ready[kind].v6,
          ready[kind].v7,
        )
        for (const [key, label] of [
          ['transferBytes', 'transferred'],
          ['decodedBytes', 'decoded'],
        ] as const) {
          profileMetrics[`${kind}Js.${key}`] = compareMetric(
            `${PAGE_LABELS[kind]}: JS received before ready, ${label}`,
            'bytes',
            bytes[kind].v6.map((count) => count[key]),
            bytes[kind].v7.map((count) => count[key]),
          )
        }
      }
      const traced = waterfalls.get(name)!
      profiles[name] = {
        cacheDisabled: true,
        cpuThrottle: throttle.cpuThrottle,
        metrics: profileMetrics,
        network: throttle.network ? {...throttle.network} : null,
        waterfalls: Object.fromEntries(
          Object.entries(traced).flatMap(([kind, {v6, v7} = {}]) =>
            v6 && v7 ? [[kind, {v6, v7}]] : [],
          ),
        ),
      }
    }

    const report: ComparisonReport = {
      environment: {
        autoUpdates: true,
        browser: `chromium ${launched.version()}`,
        cpus: os.cpus().length,
        cpuModel: os.cpus()[0]?.model ?? 'unknown',
        ci: process.env.CI === 'true',
        node: process.version,
        os: `${os.platform()} ${os.release()}`,
        httpVersion: options.httpVersion === '2' ? 'HTTP/2 (TLS)' : 'HTTP/1.1',
        modulesHost: MODULES_HOST,
        profiles: options.profiles.map((profile) => profile.name).join(','),
        runs: options.runs,
        staticServerCompression: 'brotli',
        totalMemoryGiB: Math.round(os.totalmem() / 1024 ** 3),
      },
      generatedAt: new Date().toISOString(),
      jsSize: {profile: sizeProfile.name, statistic: 'median'},
      metrics,
      profiles,
      schemaVersion: 6,
      versions: {v6: versionInfo('v6'), v7: versionInfo('v7')},
    }

    await mkdir(path.dirname(options.out), {recursive: true})
    await writeFile(options.out, `${JSON.stringify(report, null, 2)}\n`)
    const summary = renderSummary(report)
    console.log(`\n${summary}\nWrote ${options.out} and traces to ${options.traceDir}`)
    if (process.env.GITHUB_STEP_SUMMARY) {
      await appendFile(process.env.GITHUB_STEP_SUMMARY, summary)
    }
  } finally {
    await browser?.close()
    await server.close()
  }
}

function perPageEmpty<T>(make: () => T): Record<ReadyKind, T> {
  return Object.fromEntries(PAGES.map((page) => [page, make()])) as Record<ReadyKind, T>
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? (error.stack ?? error.message) : error)
  process.exitCode = 1
})
