/**
 * Runs the Functions locally against the test studio's dataset:
 *
 * - Every create or update of a validated document invokes the document Function, as its
 *   blueprint event would.
 * - The HTTP Function is served at `http://localhost:3334/validate`.
 *
 * Run with `pnpm tsx serverValidation/simulate.ts` from `dev/test-studio`, with a token that can
 * write to the dataset in `SANITY_AUTH_TOKEN`.
 */
import {createServer} from 'node:http'

import {type ClientConfig, createClient} from '@sanity/client'
import {type SanityDocument} from '@sanity/types'

import {SERVER_VALIDATED_TYPE_NAMES} from './bundle'
import {handleValidateRequest} from './functions/validate-http'
import {handler as validateOnWrite} from './functions/validate-on-write'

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

function invoke(document: SanityDocument) {
  validateOnWrite({context: {clientOptions}, event: {data: document}}).catch((error: unknown) => {
    console.error(`${document._id}@${document._rev}: failed`, error)
  })
}

client
  .listen(
    '*[_type in $types]',
    {types: SERVER_VALIDATED_TYPE_NAMES},
    {includeResult: true, includeAllVersions: true, visibility: 'query'},
  )
  .subscribe((event) => {
    if (event.type !== 'mutation' || event.transition === 'disappear' || !event.result) return
    invoke(event.result as SanityDocument)
  })

if (process.argv.includes('--backfill')) {
  const documents = await client.fetch<SanityDocument[]>('*[_type in $types]', {
    types: SERVER_VALIDATED_TYPE_NAMES,
  })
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
