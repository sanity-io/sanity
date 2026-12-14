import fs from 'node:fs'
import path from 'node:path'
import {parseArgs} from 'node:util'

import {
  type Checkpoint,
  CHECKPOINTS,
  DEFAULT_MANIFEST,
  DEFAULT_STUDIO_URL,
  DEFAULT_THEME_TOKENS,
  defaultOutDir,
  phasesFor,
  REPO_ROOT,
  resolveFromInvocation,
} from '../src/config'
import {runDiff} from '../src/diff/run'
import {loadManifest} from '../src/manifest/load'
import {type Scheme, type ViewportName} from '../src/manifest/types'
import {redact} from '../src/redact'
import {fillRubric, writeRubricTemplate} from '../src/rubric/fill'
import {STEP_IMPLEMENTATIONS} from '../src/steps'
import {type RunContext, type StepName, type StepResult, STEPS} from '../src/steps/types'
import {writeSummary} from '../src/summary'
import {formatMs, gitInfo, log, writeJson} from '../src/util'

const USAGE = `Studio UI stack eval harness

  pnpm --filter ui-eval eval --arm <name> --checkpoint <B|C|final|base> [options]
  pnpm --filter ui-eval eval diff <shotsA> <shotsB> --out <dir>
  pnpm --filter ui-eval eval rubric <runDir>... [--out <dir>]
  pnpm --filter ui-eval eval rubric --template --out <dir>

Run options:
  --only <steps>          Comma-separated subset of ${STEPS.join(',')} (default: all)
  --skip <steps>          Steps to leave out
  --reference <dir>       Baseline output folder for the same checkpoint (diff, absolute bench)
  --reference-dist <dir>  Built bench reference dist for A/B bench modes
  --out <dir>             Output folder (default: $UI_EVAL_OUT or the eval store)
  --studio-url <url>      Running studio (default: $UI_EVAL_STUDIO_URL or ${DEFAULT_STUDIO_URL})
  --manifest <file>       State manifest (default: manifest/states.json)
  --tokens <file>         Resolved theme tokens (default: $UI_EVAL_TOKENS or packages/@repo/eval-sanity-theme/generated/resolved.json)
  --states <patterns>     Comma-separated surface.state patterns, * wildcard
  --schemes <list>        light,dark
  --viewports <list>      desktop,mobile
  --concurrency <n>       Parallel browser contexts for shots (default 2)
  --self-diff             Capture a second pass into shots-repeat/ and diff it (noise floor)
  --bench-scenarios <ids> Limit the bench step to these scenarios
  --no-build              Use existing build output instead of rebuilding
  --dry-run               Print build and bench commands instead of running them
`

function list(value: string | undefined): string[] | undefined {
  return value
    ?.split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

function parseSteps(only: string | undefined, skip: string | undefined): StepName[] {
  const known = new Set<string>(STEPS)
  for (const step of [...(list(only) ?? []), ...(list(skip) ?? [])]) {
    if (!known.has(step)) throw new Error(`unknown step "${step}" (known: ${STEPS.join(', ')})`)
  }
  const selected = (list(only) as StepName[] | undefined) ?? [...STEPS]
  const skipped = new Set(list(skip))
  return STEPS.filter((step) => selected.includes(step) && !skipped.has(step))
}

async function run(argv: string[]) {
  const {values} = parseArgs({
    args: argv,
    options: {
      'arm': {type: 'string'},
      'checkpoint': {type: 'string'},
      'only': {type: 'string'},
      'skip': {type: 'string'},
      'reference': {type: 'string'},
      'reference-dist': {type: 'string'},
      'out': {type: 'string'},
      'studio-url': {type: 'string'},
      'manifest': {type: 'string'},
      'tokens': {type: 'string'},
      'states': {type: 'string'},
      'schemes': {type: 'string'},
      'viewports': {type: 'string'},
      'concurrency': {type: 'string'},
      'self-diff': {type: 'boolean', default: false},
      'bench-scenarios': {type: 'string'},
      'no-build': {type: 'boolean', default: false},
      'dry-run': {type: 'boolean', default: false},
      'help': {type: 'boolean', default: false},
    },
  })
  if (values.help) {
    process.stdout.write(USAGE)
    return 0
  }
  if (!values.arm || !/^[a-z0-9][a-z0-9._-]*$/i.test(values.arm)) {
    throw new Error('--arm <name> is required (letters, digits, dot, dash, underscore)')
  }
  const checkpoint = values.checkpoint as Checkpoint
  if (!CHECKPOINTS.includes(checkpoint)) {
    throw new Error(`--checkpoint must be one of ${CHECKPOINTS.join(', ')}`)
  }
  const outDir = values.out
    ? resolveFromInvocation(values.out)
    : defaultOutDir(values.arm, checkpoint)
  const manifestPath = values.manifest ? resolveFromInvocation(values.manifest) : DEFAULT_MANIFEST
  const manifest = loadManifest(manifestPath)
  const phases = phasesFor(checkpoint)
  const context: RunContext = {
    arm: values.arm,
    checkpoint,
    phases,
    outDir,
    referenceDir: values.reference ? resolveFromInvocation(values.reference) : null,
    referenceDist: values['reference-dist']
      ? resolveFromInvocation(values['reference-dist'])
      : null,
    studioUrl: (
      values['studio-url'] ??
      process.env.UI_EVAL_STUDIO_URL ??
      DEFAULT_STUDIO_URL
    ).replace(/\/$/, ''),
    manifestPath,
    manifest,
    filter: {
      phases,
      states: list(values.states),
      schemes: list(values.schemes) as Scheme[] | undefined,
      viewports: list(values.viewports) as ViewportName[] | undefined,
    },
    tokensPath: values.tokens
      ? resolveFromInvocation(values.tokens)
      : (process.env.UI_EVAL_TOKENS ?? DEFAULT_THEME_TOKENS),
    concurrency: Number(values.concurrency ?? 2),
    selfDiff: values['self-diff'],
    benchScenarios: list(values['bench-scenarios']) ?? null,
    noBuild: values['no-build'],
    dryRun: values['dry-run'],
  }
  const steps = parseSteps(values.only, values.skip)
  fs.mkdirSync(outDir, {recursive: true})
  log(`ui-eval: arm ${context.arm}, checkpoint ${checkpoint}, steps ${steps.join(',')}`)
  log(`ui-eval: writing to ${outDir}`)

  const summaryFile = path.join(outDir, 'summary.json')
  const previous = fs.existsSync(summaryFile)
    ? (JSON.parse(fs.readFileSync(summaryFile, 'utf8')) as {steps?: Record<string, StepResult>})
    : {}
  const results: Partial<Record<StepName, StepResult>> = {...previous.steps}
  for (const step of steps) {
    const started = performance.now()
    log(`ui-eval: ${step} …`)
    let result: StepResult
    try {
      const outcome = await STEP_IMPLEMENTATIONS[step](context)
      result = {...outcome, durationMs: Math.round(performance.now() - started)}
    } catch (error) {
      const message = redact(
        error instanceof Error ? (error.stack ?? error.message) : String(error),
      )
      result = {
        status: 'error',
        durationMs: Math.round(performance.now() - started),
        summary: {},
        notes: [message.split('\n').slice(0, 6).join('\n')],
      }
    }
    results[step] = result
    log(`ui-eval: ${step} ${result.status} in ${formatMs(result.durationMs)}`)
    for (const note of result.notes) log(`  ${note}`)
    writeSummary(context, results, gitInfo(REPO_ROOT))
  }
  const failed = steps.filter((step) => {
    const status = results[step]?.status
    return status === 'error' || status === 'failed'
  })
  return failed.length > 0 ? 1 : 0
}

async function diffCommand(argv: string[]) {
  const {values, positionals} = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {out: {type: 'string'}},
  })
  if (positionals.length !== 2 || !values.out) {
    throw new Error('usage: eval diff <shotsA> <shotsB> --out <dir>')
  }
  const out = resolveFromInvocation(values.out)
  const result = await runDiff({
    current: resolveFromInvocation(positionals[0]),
    reference: resolveFromInvocation(positionals[1]),
    outDir: out,
  })
  writeJson(path.join(out, 'diff-summary.json'), result.summary)
  log(`diff: ${result.summary.shots} shots, report at ${path.join(out, 'index.html')}`)
  return 0
}

async function rubricCommand(argv: string[]) {
  const {values, positionals} = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {out: {type: 'string'}, template: {type: 'boolean', default: false}},
  })
  if (values.template) {
    const files = writeRubricTemplate(resolveFromInvocation(values.out ?? '.'))
    log(`rubric: wrote ${files.join(', ')}`)
    return 0
  }
  if (positionals.length === 0) throw new Error('usage: eval rubric <runDir>... [--out <dir>]')
  const out = values.out ? resolveFromInvocation(values.out) : resolveFromInvocation('.')
  const files = fillRubric(
    positionals.map((dir) => resolveFromInvocation(dir)),
    out,
  )
  log(`rubric: wrote ${files.join(', ')}`)
  return 0
}

async function main() {
  const [command, ...rest] = process.argv.slice(2)
  if (command === 'diff') return diffCommand(rest)
  if (command === 'rubric') return rubricCommand(rest)
  if (command === 'run') return run(rest)
  return run(process.argv.slice(2))
}

main().then(
  (code) => {
    process.exitCode = code
  },
  (error: unknown) => {
    process.stderr.write(`${redact(error instanceof Error ? error.message : String(error))}\n`)
    process.exitCode = 2
  },
)
