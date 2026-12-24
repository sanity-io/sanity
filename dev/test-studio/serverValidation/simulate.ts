/**
 * Runs the Functions locally against the test studio's dataset:
 *
 * - Every create or update of a validated document invokes the document Function, as its
 *   blueprint event would.
 * - The HTTP Function is served at `http://localhost:3334/validate`.
 *
 * Run with `pnpm tsx serverValidation/build.ts && node serverValidation/dist/simulate/index.js` from
 * `dev/test-studio`, with a token that can write to the dataset in `SANITY_AUTH_TOKEN`.
 */
import {createServer} from 'node:http'

import {type ClientConfig, createClient} from '@sanity/client'
import {type SanityDocument} from '@sanity/types'

import {createValidateOnWriteHandler} from '../../../packages/@sanity/validation/src/serverValidation/functionHandlers'
import {validator} from './bundle'
import {handleValidateRequest} from './functions/validate-http'
import {STAMPED_DOCUMENTS_FILTER} from './scope'

const token = process.env.SANITY_AUTH_TOKEN
if (!token) throw new Error('Set SANITY_AUTH_TOKEN to a token that can write to the dataset')

const clientOptions: ClientConfig = {
  projectId: process.env.SANITY_PROJECT_ID ?? 'ppsg7ml5',
  dataset: process.env.SANITY_DATASET ?? 'test',
  token,
  apiVersion: '2025-02-19',
  useCdn: false,
}
const client = createClient({...clientOptions, perspective: 'raw'})
const port = Number(process.env.PORT ?? 3334)

const validateOnWrite = createValidateOnWriteHandler(validator)

function invoke(document: SanityDocument) {
  validateOnWrite({context: {clientOptions}, event: {data: document}}).catch((error: unknown) => {
    console.error(`${document._id}@${document._rev}: failed`, error)
  })
}

client
  .listen(
    `*[${STAMPED_DOCUMENTS_FILTER}]`,
    {},
    {includeResult: true, includeAllVersions: true, visibility: 'query'},
  )
  .subscribe((event) => {
    if (event.type !== 'mutation' || event.transition === 'disappear' || !event.result) return
    invoke(event.result as SanityDocument)
  })

if (process.argv.includes('--backfill')) {
  const documents = await client.fetch<SanityDocument[]>(`*[${STAMPED_DOCUMENTS_FILTER}]`)
  documents.forEach(invoke)
}

createServer(async (incoming, outgoing) => {
  const chunks: Buffer[] = []
  for await (const chunk of incoming) chunks.push(chunk as Buffer)
  const request = new Request(new URL(incoming.url ?? '/', `http://localhost:${port}`), {
    method: incoming.method,
    headers: {'content-type': incoming.headers['content-type'] ?? 'application/json'},
    body: incoming.method === 'POST' ? Buffer.concat(chunks) : undefined,
  })
  try {
    const response = await handleValidateRequest(request, {client})
    outgoing.writeHead(response.status, Object.fromEntries(response.headers))
    outgoing.end(await response.text())
  } catch (error) {
    outgoing.writeHead(500, {'content-type': 'application/json'})
    outgoing.end(JSON.stringify({error: error instanceof Error ? error.message : String(error)}))
  }
}).listen(port, () => {
  console.log(`Listening for validated documents; /validate on http://localhost:${port}`)
})
