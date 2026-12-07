/* oxlint-disable no-console -- a CLI script: it reports to the terminal */
// Build, prove, check health, deploy. Every trap the old studio hit is a step here.
//
//   pnpm run deploy:studio              dry run (the default): every step except the deploy itself
//   pnpm run deploy:studio --deploy     also deploys (needs the user's go, and SANITY_STUDIO_DESIGN_APP_ID)
//
// 1. check.mts and the unit tests.
// 2. Build the sanity package: `sanity build` ships the compiled package, not the source.
// 3. Build the studio and search the output for this commit's proof string.
// 4. Health: the adapter against every fixture, and against each workspace's dataset (read only).
// 5. Deploy with the app id from the environment.
//
// Run it through `pnpm run`, which puts tsx, vitest and sanity on PATH.

import {execFileSync} from 'node:child_process'
import {readdirSync, readFileSync, statSync} from 'node:fs'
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
sh('tsx', ['scripts/check.mts'])
sh('vitest', ['run', '--root', '.'])

step('2. Build the sanity package')
sh('pnpm', ['--filter', 'sanity', 'build'])

step('3. Build the studio and prove it')
const head = sh('git', ['rev-parse', '--short', 'HEAD']).trim()
const proof = `studio-design-proof-${head}`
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
if (!process.env.SANITY_STUDIO_DESIGN_APP_ID) {
  console.log('  no SANITY_STUDIO_DESIGN_APP_ID set: a deploy would need one')
}
if (!deploy) {
  console.log('  dry run: would run `sanity deploy` (pass --deploy, with the user’s go)')
  process.exit(0)
}
if (!process.env.SANITY_STUDIO_DESIGN_APP_ID) {
  console.error('deploy: set SANITY_STUDIO_DESIGN_APP_ID first')
  process.exit(1)
}
sh('sanity', ['deploy', '--yes'])
console.log(`deploy: deployed ${head}`)
