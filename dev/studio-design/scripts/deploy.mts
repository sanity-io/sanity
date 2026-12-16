/* oxlint-disable no-console -- a CLI script: it reports to the terminal */
// Build, prove, check health, deploy. Every trap the old studio hit is a step here.
//
//   pnpm run deploy:studio              dry run (the default): every step except the deploy itself
//   pnpm run deploy:studio --deploy     also deploys (needs the user's go)
//
// 1. check.mts and the unit tests.
// 2. Build the sanity package: `sanity build` ships the compiled package, not the source.
// 3. Build the studio and search the output for this commit's proof string.
// 4. Health: the adapter against every fixture, and against each workspace's dataset (read only).
// 5. Deploy that exact dist/ (`--no-build`). The first deploy creates the app on deployment.json's
//    host and writes the new app id back there; later deploys reuse it. autoUpdates is off in
//    sanity.cli.ts. Then fetch the live studio and look for the proof string again.
//
// Every deploy also writes each workspace's schema to its dataset (`_.schemas.<workspace>`): the
// CLI has no way to skip it.
//
// Run it through `pnpm run`, which puts tsx, vitest and sanity on PATH.

import {execFileSync} from 'node:child_process'
import {readdirSync, readFileSync, statSync, writeFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

import {DEFINITIONS_QUERY, readDefinitions} from '../kit/data/conditions'
import broken from '../kit/data/fixtures/broken-shapes.json'
import mixed from '../kit/data/fixtures/mixed-shapes.json'
import {PROJECT_ID, STOPGAP_DATASET} from '../kit/workspaces'

const FOLDER = dirname(dirname(fileURLToPath(import.meta.url)))
const deploy = process.argv.includes('--deploy')

function step(title: string) {
  console.log(`\n== ${title}`)
}

function sh(cmd: string, args: string[], cwd = FOLDER): string {
  console.log(`  $ ${cmd} ${args.join(' ')}`)
  return execFileSync(cmd, args, {
    cwd,
    stdio: ['ignore', 'pipe', 'inherit'],
    maxBuffer: 64 * 1024 * 1024,
  }).toString()
}

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? filesUnder(path) : [path]
  })
}

const failures: string[] = []

step('1. Checks and unit tests')
{
  // Deploy only what everyone can see: the integration branch, clean, level with origin.
  const branch = sh('git', ['rev-parse', '--abbrev-ref', 'HEAD']).trim()
  const dirty = sh('git', ['status', '--porcelain', '--untracked-files=no']).trim()
  sh('git', ['fetch', 'origin', 'explorations/design-studio'])
  const level =
    sh('git', ['rev-parse', 'HEAD']).trim() ===
    sh('git', ['rev-parse', 'origin/explorations/design-studio']).trim()
  // A branch with a host of its own (deployment.json) deploys from itself, clean and pushed. The
  // shared host deploys only from the integration branch.
  const host = (JSON.parse(readFileSync(new URL('../deployment.json', import.meta.url), 'utf8')) as {
    host: string
  }).host
  const own = host !== 'studio-design'
  if (own) sh('git', ['fetch', 'origin', branch])
  const pushed =
    own &&
    sh('git', ['rev-parse', 'HEAD']).trim() === sh('git', ['rev-parse', `origin/${branch}`]).trim()
  if (deploy && own && (dirty || !pushed)) {
    console.error(`deploy: ${host} deploys from ${branch}, clean and pushed`)
    process.exit(1)
  }
  if (deploy && !own && (branch !== 'explorations/design-studio' || dirty || !level)) {
    console.error('deploy: deploy only from explorations/design-studio, clean and pushed (pnpm land)')
    process.exit(1)
  }
}
sh('tsx', ['scripts/check.mts'])
{
  // A seam on a local branch has no PR yet: the deployed studio would show code nobody can review.
  const local = (JSON.parse(readFileSync(new URL('../baseline.json', import.meta.url), 'utf8')) as {
    seams: {id: string; status: string}[]
  }).seams.filter((s) => s.status === 'local branch')
  if (local.length && !process.argv.includes('--allow-local-seams')) {
    console.error(`deploy: seams on local branches, open their PRs first: ${local.map((s) => s.id).join(', ')}`)
    process.exit(1)
  }
}
sh('vitest', ['run', '--root', '.'])

step('2. Build the sanity package')
sh('pnpm', ['--filter', 'sanity', 'build'])

step('3. Build the studio and prove it')
const head = sh('git', ['rev-parse', '--short', 'HEAD']).trim()
const proof = `studio-design-proof-${head}`
// The stamp of a deployed build carries its deploy time (read by sanity.cli.ts).
if (deploy) process.env.STUDIO_DESIGN_DEPLOYED_AT = new Date().toISOString()
sh('sanity', ['build', '--yes'])
const found = filesUnder(join(FOLDER, 'dist')).some(
  (f) => f.endsWith('.js') && readFileSync(f, 'utf8').includes(proof),
)
if (found) console.log(`  proof string ${proof} found in dist/`)
else failures.push(`proof string ${proof} not found in dist/: the build is not this commit`)

step('4. Health')
for (const fixture of [mixed, broken]) {
  const report = readDefinitions(fixture.documents)
  const ok = report.withProblems.length === fixture.expectProblems
  console.log(`  ${ok ? 'green' : 'RED'}  fixture ${fixture.name}`)
  if (!ok) failures.push(`fixture ${fixture.name}`)
}
const datasets = new Set([
  process.env.SANITY_STUDIO_DATASET_PERSONALIZATION || STOPGAP_DATASET,
  process.env.SANITY_STUDIO_DATASET_LOCALIZATION || STOPGAP_DATASET,
])
for (const dataset of datasets) {
  const out = sh('sanity', [
    'documents',
    'query',
    '--project',
    PROJECT_ID,
    '--dataset',
    dataset,
    '--api-version',
    '2025-08-18',
    DEFINITIONS_QUERY,
  ])
  const report = readDefinitions(JSON.parse(out))
  const ok = report.withProblems.length === 0
  console.log(
    `  ${ok ? 'green' : 'RED'}  ${dataset}: ${report.total} definitions, ${report.byShape.object} to migrate`,
  )
  if (!ok)
    failures.push(`dataset ${dataset}: ${report.withProblems.length} definitions with problems`)
}

if (failures.length) {
  console.error(
    `\ndeploy: stopped, ${failures.length} failed:\n${failures.map((f) => `  - ${f}`).join('\n')}`,
  )
  process.exit(1)
}

step('5. Deploy')
const DEPLOYMENT_FILE = join(FOLDER, 'deployment.json')
const deployment = JSON.parse(readFileSync(DEPLOYMENT_FILE, 'utf8')) as {
  host: string
  appId: string | null
}
const appId = process.env.SANITY_STUDIO_DESIGN_APP_ID || deployment.appId
const args = ['deploy', '--no-build', '--yes', '--json']
if (!appId) args.push('--url', deployment.host)
if (!deploy) {
  console.log(
    `  dry run: would run \`sanity ${args.join(' ')}\` (pass --deploy, with the user’s go)`,
  )
  console.log(
    appId
      ? `  app id ${appId}`
      : `  no app id yet: the first deploy creates ${deployment.host}.sanity.studio`,
  )
  process.exit(0)
}
const out = sh('sanity', args)
console.log(out)

/** Finds the app id in the CLI's JSON answer, wherever it sits. */
function findAppId(value: unknown): string | null {
  if (!value || typeof value !== 'object') return null
  const record = value as Record<string, unknown>
  for (const key of ['appId', 'applicationId']) {
    if (typeof record[key] === 'string') return record[key] as string
  }
  // The CLI's --json answer names the created app as `application.id`.
  const application = record.application as Record<string, unknown> | undefined
  if (application && typeof application.id === 'string') return application.id
  for (const child of Object.values(record)) {
    const found = findAppId(child)
    if (found) return found
  }
  return null
}
let deployedAppId = appId
try {
  // The JSON answer is the last block that starts at the beginning of a line; the CLI prints an
  // example config with braces before it.
  deployedAppId = findAppId(JSON.parse(out.slice(out.lastIndexOf('\n{') + 1))) ?? appId
} catch {
  // Not JSON: keep what we had and say so below.
}
if (deployedAppId && deployedAppId !== deployment.appId) {
  writeFileSync(
    DEPLOYMENT_FILE,
    `${JSON.stringify({...deployment, appId: deployedAppId}, null, 2)}\n`,
  )
  console.log(`  recorded app id ${deployedAppId} in deployment.json; commit it`)
}
if (!deployedAppId) console.warn('  no app id in the CLI output: set it in deployment.json by hand')

// The live studio must serve this commit.
const url = `https://${deployment.host}.sanity.studio`
const html = await (await fetch(url)).text()
const scripts = [...html.matchAll(/src="([^"]+\.js)"/g)].map((m) => new URL(m[1], url).toString())
let live = false
for (const src of scripts) {
  if ((await (await fetch(src)).text()).includes(proof)) live = true
}
if (!live) {
  // The proof string sits in a lazily loaded chunk; look through the chunks dist/ holds.
  for (const file of filesUnder(join(FOLDER, 'dist', 'static'))) {
    if (!file.endsWith('.js') || !readFileSync(file, 'utf8').includes(proof)) continue
    const res = await fetch(`${url}/static/${file.split('/static/')[1]}`)
    if (res.ok && (await res.text()).includes(proof)) live = true
  }
}
console.log(live ? `deploy: ${url} serves ${head}` : `deploy: RED, ${url} does not serve ${proof}`)
process.exit(live ? 0 : 1)
