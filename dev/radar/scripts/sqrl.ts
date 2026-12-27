// oxlint-disable no-console
/**
 * Compute the SQRL score from the stored main-branch benchRun and gitTag
 * documents and upsert one `sqrlScore` document for every commit. Run by
 * .github/workflows/bench.yml after `bench store`.
 *
 *   pnpm --filter radar sqrl -- --dry-run   # print every commit's score, write nothing
 *   pnpm --filter radar sqrl                # upsert every commit's document
 *
 * Every run rewrites the whole history, so a backfilled run, a late npm
 * deprecation or a formula change reaches every stored score the same night.
 *
 * Writes need RADAR_SANITY_WRITE_TOKEN (CI only). A dry run reads with
 * SANITY_AUTH_TOKEN, falling back to the `sanity login` token.
 */
import {execFileSync} from 'node:child_process'
import {existsSync, readFileSync} from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'

import {readEnv} from '@repo/utils'
import {createClient} from '@sanity/client'

import {type SqrlRun} from '../sqrl/inputs'
import {SQRL_RUNS_PARAMS, SQRL_RUNS_QUERY, SQRL_TAGS_QUERY} from '../sqrl/queries'
import {
  hasUserFacingFix,
  hotpatchCandidates,
  type PatchCommit,
  type SqrlTag,
} from '../sqrl/reliability'
import {computeSqrlScores, type SqrlScoreDocument} from '../sqrl/score'

const METRICS_PROJECT_ID = 'mhfozd0z'
const METRICS_DATASET = 'bench'

/** sqrlScore documents are ~10 KB each; 50 keeps a backfill transaction well under the request limit. */
const MUTATIONS_PER_TRANSACTION = 50
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..')

function parsePatchCommits(raw: string): PatchCommit[] {
  return raw
    .split('\x1e')
    .map((block) => block.trim())
    .filter((block) => block.length > 0)
    .map((block) => {
      const [subject = '', ...files] = block.split('\n')
      return {
        subject: subject.trim(),
        files: files.map((file) => file.trim()).filter((file) => file.length > 0),
      }
    })
}

function commitsForPatchRange(previousTag: string, tag: string): PatchCommit[] {
  const raw = execFileSync(
    'git',
    ['log', '--format=%x1e%s', '--name-only', '--end-of-options', `${previousTag}..${tag}`],
    {cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024},
  )
  return parsePatchCommits(raw)
}

function enrichPatchTags(tags: SqrlTag[]): SqrlTag[] {
  const candidates = hotpatchCandidates(tags)
  const classification = new Map(
    candidates.map(({tag, previousTag}) => [
      tag.tag,
      hasUserFacingFix(commitsForPatchRange(previousTag.tag, tag.tag)),
    ]),
  )
  return tags.map((tag) => {
    const isFix = classification.get(tag.tag)
    return isFix === undefined ? tag : {...tag, hasUserFacingFix: isFix}
  })
}

function cliLoginToken(): string | undefined {
  const configPath = path.join(os.homedir(), '.config', 'sanity', 'config.json')
  const config: unknown = existsSync(configPath)
    ? JSON.parse(readFileSync(configPath, 'utf8'))
    : undefined
  return typeof config === 'object' &&
    config !== null &&
    'authToken' in config &&
    typeof config.authToken === 'string'
    ? config.authToken
    : undefined
}

function readToken(dryRun: boolean): string {
  if (dryRun) {
    const token =
      process.env.SANITY_AUTH_TOKEN || process.env.RADAR_SANITY_WRITE_TOKEN || cliLoginToken()
    if (token) return token
    throw new Error(
      'A dry run reads the private dataset: set SANITY_AUTH_TOKEN or run `sanity login`',
    )
  }
  return readEnv('RADAR_SANITY_WRITE_TOKEN')
}

function formatNumber(value: number | null, digits = 2): string {
  return value === null ? 'n/a' : value.toFixed(digits)
}

function printSummary(document: SqrlScoreDocument): void {
  console.log(
    `SQRL ${formatNumber(document.score, 1)} at ${document.git.sha.slice(0, 10)} (${document.git.committedAt}); ` +
      `this commit ${formatNumber(document.scoreCommit, 1)}, raw ${formatNumber(document.scoreRaw, 1)}; ` +
      `host ${formatNumber(document.host.calibrationMs)} ms ${document.host.cpuModel ?? ''}; ` +
      `${document.benchRunIds.length} run(s)`,
  )
  console.table(
    document.pillars.map((pillar) => ({
      pillar: pillar.label,
      weight: formatNumber(pillar.weight, 3),
      score: formatNumber(pillar.score, 1),
    })),
  )
  console.table(
    document.inputs.map((input) => ({
      input: input.key,
      weight: formatNumber(input.weight, 4),
      value: formatNumber(input.value, 3),
      reference: formatNumber(input.referenceValue, 3),
      ratio: formatNumber(input.ratio, 3),
      points: formatNumber(input.contributionPoints, 2),
      change30d: formatNumber(input.changePoints30d, 2),
      trend: input.trend,
    })),
  )
  console.log(
    `Reliability: ${document.reliability.count} event(s) in the trailing ${document.reliability.windowWeeks} weeks ` +
      `(reference ${document.reliability.referenceCount}): ` +
      document.reliability.events
        .map((event) => `${event.kind} ${event.tag} ${event.day}`)
        .join(', '),
  )
}

async function main(): Promise<void> {
  const {values} = parseArgs({
    // pnpm forwards `--` verbatim, and parseArgs would demote everything after it to positionals
    args: process.argv.slice(2).filter((arg) => arg !== '--'),
    options: {
      'dry-run': {type: 'boolean', default: false},
    },
  })
  const dryRun = values['dry-run']

  const client = createClient({
    projectId: METRICS_PROJECT_ID,
    dataset: METRICS_DATASET,
    apiVersion: '2025-02-19',
    token: readToken(dryRun),
    useCdn: false,
    perspective: 'raw',
  })

  const [runs, tags] = await Promise.all([
    client.fetch<SqrlRun[]>(SQRL_RUNS_QUERY, SQRL_RUNS_PARAMS),
    client.fetch<SqrlTag[]>(SQRL_TAGS_QUERY),
  ])
  const scores = computeSqrlScores(runs, enrichPatchTags(tags))
  const latest = scores.at(-1)
  if (latest === undefined) throw new Error('No main-branch benchRun documents to score')
  console.log(
    `Computed ${scores.length} commit(s) from ${runs.length} run(s) and ${tags.length} tag(s)`,
  )
  printSummary(latest)

  if (dryRun) {
    console.table(
      scores.map((score) => ({
        committedAt: score.git.committedAt,
        sha: score.git.sha.slice(0, 10),
        score: formatNumber(score.score, 1),
        commit: formatNumber(score.scoreCommit, 1),
        raw: formatNumber(score.scoreRaw, 1),
      })),
    )
    console.log('Dry run - nothing written')
    return
  }

  for (let offset = 0; offset < scores.length; offset += MUTATIONS_PER_TRANSACTION) {
    const batch = scores.slice(offset, offset + MUTATIONS_PER_TRANSACTION)
    // oxlint-disable-next-line no-await-in-loop -- one transaction at a time keeps the request rate low and a failure leaves a clean prefix
    await batch
      .reduce(
        (transaction, document) => transaction.createOrReplace(document),
        client.transaction(),
      )
      .commit()
    console.log(`Upserted ${Math.min(offset + batch.length, scores.length)}/${scores.length}`)
  }
}

await main()
