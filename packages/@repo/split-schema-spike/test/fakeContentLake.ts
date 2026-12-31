import {createServer, type IncomingMessage, type ServerResponse} from 'node:http'
import {type AddressInfo} from 'node:net'

import {createClient, type SanityClient} from '@sanity/client'
import {evaluate, parse} from 'groq-js'

export const API_VERSION = '2025-02-19'
const DATASET = 'test'

export interface FakeContentLake {
  url: string
  /** Settings for a real `@sanity/client`, so they can be sent to a worker */
  clientConfig: {
    projectId: string
    dataset: string
    apiVersion: string
    apiHost: string
    useProjectHostname: false
    useCdn: false
  }
  client: SanityClient
  /** Requests served, by kind */
  requests: {query: number; doc: number; moderation: number}
  close: () => Promise<void>
}

function send(response: ServerResponse, status: number, body: unknown) {
  response.writeHead(status, {'content-type': 'application/json'})
  response.end(JSON.stringify(body))
}

async function readBody(request: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = []
  for await (const chunk of request) chunks.push(chunk as Buffer)
  return Buffer.concat(chunks).toString('utf8')
}

/**
 * A local HTTP server that answers GROQ queries with groq-js and document availability like the
 * Content Lake does, plus an external moderation service. The validators talk to it through a real
 * `@sanity/client`, or `fetch` for the external check.
 */
export async function startFakeContentLake(
  documents: readonly {_id: string; _type: string}[],
): Promise<FakeContentLake> {
  const byId = new Map(documents.map((document) => [document._id, document]))
  const requests = {query: 0, doc: 0, moderation: 0}

  const server = createServer((request, response) => {
    void (async () => {
      const url = new URL(request.url ?? '/', 'http://localhost')

      const moderation = url.pathname.match(/^\/moderation\/(allow|deny|fail)$/)
      if (moderation) {
        requests.moderation++
        if (moderation[1] === 'fail') return send(response, 503, {error: 'unavailable'})
        return send(
          response,
          200,
          moderation[1] === 'allow'
            ? {allowed: true}
            : {allowed: false, reason: 'The source is on the blocklist'},
        )
      }

      if (url.pathname.endsWith(`/data/query/${DATASET}`)) {
        requests.query++
        let query = url.searchParams.get('query') ?? ''
        const params: Record<string, unknown> = {}
        for (const [key, value] of url.searchParams) {
          if (key.startsWith('$')) params[key.slice(1)] = JSON.parse(value)
        }
        if (request.method === 'POST') {
          const body = JSON.parse(await readBody(request)) as {
            query: string
            params?: Record<string, unknown>
          }
          query = body.query
          Object.assign(params, body.params)
        }
        const value = await evaluate(parse(query, {params}), {dataset: [...byId.values()], params})
        return send(response, 200, {query, result: await value.get(), ms: 1})
      }

      const doc = url.pathname.match(new RegExp(`/data/doc/${DATASET}/(.+)$`))
      if (doc?.[1]) {
        requests.doc++
        const ids = decodeURIComponent(doc[1]).split(',')
        return send(response, 200, {
          documents: ids.flatMap((id) => {
            const found = byId.get(id)
            return found ? [found] : []
          }),
          omitted: ids.filter((id) => !byId.has(id)).map((id) => ({id, reason: 'existence'})),
        })
      }

      return send(response, 404, {error: `Not handled: ${request.method} ${url.pathname}`})
    })().catch((error: unknown) => send(response, 500, {error: String(error)}))
  })

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const {port} = server.address() as AddressInfo
  const url = `http://127.0.0.1:${port}`
  const clientConfig = {
    projectId: 'spike',
    dataset: DATASET,
    apiVersion: API_VERSION,
    apiHost: url,
    useProjectHostname: false,
    useCdn: false,
  } as const

  return {
    url,
    clientConfig,
    client: createClient(clientConfig),
    requests,
    close: () =>
      new Promise((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      ),
  }
}
