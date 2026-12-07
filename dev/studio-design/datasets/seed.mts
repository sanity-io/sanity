/* oxlint-disable no-console -- a CLI script: it reports to the terminal */
// Seeds one of the studio's own datasets from its source. NOT RUN YET: creating the datasets and
// writing to them waits for the user's go.
//
//   tsx datasets/seed.mts ds-nordic-books              dry run: reads the source, prints the plan
//   tsx datasets/seed.mts ds-nordic-books --write      writes (needs SANITY_SEED_TOKEN, a token
//                                                     with write access to the target only)
//
// The dataset itself is created by hand, once, after the go:
//   pnpm exec sanity dataset create <dataset> --visibility private
// This script never creates or deletes a dataset, and never writes to the source.
//
// An empty `types` list copies every non-system type the source has. Releases and versions are
// not copied: the permutation list (PERMUTATIONS.md in the old studio) is rebuilt by its own
// scripts once the base documents exist.

import {SEEDS} from './seeds'

const PROJECT_ID = process.env.SANITY_STUDIO_PROJECT_ID || 'ppsg7ml5'
const API = '2025-08-18'

const name = process.argv[2]
const write = process.argv.includes('--write')
const plan = SEEDS.find((s) => s.dataset === name)
if (!plan) {
  console.error(`seed: name one of ${SEEDS.map((s) => s.dataset).join(', ')}`)
  process.exit(1)
}

const readToken = process.env.SANITY_READ_TOKEN
const writeToken = process.env.SANITY_SEED_TOKEN

async function query(dataset: string, groq: string): Promise<unknown[]> {
  const url = `https://${PROJECT_ID}.api.sanity.io/v${API}/data/query/${dataset}?query=${encodeURIComponent(groq)}&perspective=raw`
  const res = await fetch(url, {headers: readToken ? {Authorization: `Bearer ${readToken}`} : {}})
  if (!res.ok) throw new Error(`query ${dataset}: ${res.status} ${await res.text()}`)
  return ((await res.json()) as {result: unknown[]}).result
}

async function mutate(dataset: string, docs: unknown[]) {
  const url = `https://${PROJECT_ID}.api.sanity.io/v${API}/data/mutate/${dataset}?visibility=async`
  for (let i = 0; i < docs.length; i += 100) {
    const res = await fetch(url, {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'Authorization': `Bearer ${writeToken}`},
      body: JSON.stringify({
        mutations: docs.slice(i, i + 100).map((doc) => ({createOrReplace: doc})),
      }),
    })
    if (!res.ok) throw new Error(`mutate ${dataset}: ${res.status} ${await res.text()}`)
  }
}

const typeFilter = plan.types.length
  ? `_type in ${JSON.stringify(plan.types)}`
  : `!(_type match "system.*") && !(_type match "sanity.*")`
// Published and drafts only; versions in releases are rebuilt by their own scripts.
const docs = await query(plan.source, `*[${typeFilter} && !(_id in path("versions.**"))]`)
const variants = plan.variants ? await query(plan.source, `*[_type == "system.variant"]`) : []

console.log(`seed ${plan.dataset} (${plan.business}) from ${plan.source}`)
console.log(`  ${docs.length} documents, ${variants.length} variant definitions`)

if (plan.dataset === plan.source) throw new Error('seed: target and source are the same dataset')
if (!write) {
  console.log(
    '  dry run: nothing written. Pass --write after the dataset exists and the user said go.',
  )
  process.exit(0)
}
if (!writeToken) {
  console.error('seed: set SANITY_SEED_TOKEN')
  process.exit(1)
}
await mutate(plan.dataset, [...docs, ...variants])
console.log(`  written to ${plan.dataset}`)
