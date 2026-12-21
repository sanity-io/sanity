import * as fs from 'node:fs/promises'
import * as http from 'node:http'
import * as os from 'node:os'
import path from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {Worker} from 'node:worker_threads'

import {createClient, type SanityClient} from '@sanity/client'
import {extractManifestSchemaTypes, type ManifestSchemaType} from '@sanity/schema/_internal'
import {type SanityDocument, type ValidationMarker} from '@sanity/types'
import {
  type DocumentValidationResult,
  validateDocument,
  validateDocuments,
  validationMarkerCodes,
} from '@sanity/validation'
import {evaluateDocumentInternal} from '@sanity/validation/_internal'
import {from} from 'rxjs'
import {createSchema} from 'sanity'
import {afterAll, beforeAll, describe, expect, it} from 'vitest'

import {buildValidationBundle, defineValidationModule, hydrateValidationSchema} from '../src'
import {fixtureSchemaTypes} from './fixtures/studio'

const STUDIO_FIXTURES_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  './fixtures/studio',
)

const WORKER_SCRIPT_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  './parity.worker.mjs',
)

interface DatasetFixtureRecord {
  _id: string
  _type: string
  slug?: {current?: string}
  verified?: boolean
  role?: string
  _system?: {delete?: boolean}
}

function createInMemorySanityClient(datasetDocs: readonly DatasetFixtureRecord[]): SanityClient {
  const byId = new Map(datasetDocs.map((doc) => [doc._id, doc]))

  const runFetch = (async (
    query: string,
    params: Record<string, unknown> = {},
  ): Promise<unknown> => {
    if (query.includes('count(*[_type == $type && slug.current == $slug')) {
      const type = params.type as string
      const slug = params.slug as string
      const draft = params.draft as string
      const published = params.published as string
      let count = 0
      for (const doc of byId.values()) {
        if (
          doc._type === type &&
          doc.slug?.current === slug &&
          doc._id !== draft &&
          doc._id !== published
        ) {
          count += 1
        }
      }
      return count
    }

    if (query.includes('_system.delete == true')) {
      const id = params.id as string
      const doc = byId.get(id)
      return Boolean(doc?._system?.delete)
    }

    if (query.includes('*[_id == $id][0]{verified, role}')) {
      const id = params.id as string
      const doc = byId.get(id)
      return doc ? {verified: doc.verified, role: doc.role} : null
    }

    if (query.includes('*[_id in $ids]{_id, _type}')) {
      const ids = (params.ids as string[]) ?? []
      return ids
        .map((id) => byId.get(id))
        .filter((doc): doc is DatasetFixtureRecord => Boolean(doc))
        .map((doc) => ({_id: doc._id, _type: doc._type}))
    }

    throw new Error(`Unhandled mock GROQ query: ${query}`)
  }) as SanityClient['fetch']

  const runRequest = (async (options: {url: string}): Promise<unknown> => {
    const url = typeof options.url === 'string' ? options.url : ''
    const match = url.match(/\/data\/doc\/test\/(.+)$/)
    if (match && match[1]) {
      const ids = match[1].split(',').filter(Boolean)
      const omitted = ids
        .filter((id) => !byId.has(id))
        .map((id) => ({id, reason: 'existence' as const}))
      return {omitted}
    }
    throw new Error(`Unhandled mock request url: ${url}`)
  }) as SanityClient['request']

  const client = createClient({
    projectId: 'validation-test',
    dataset: 'test',
    apiVersion: '2025-02-19',
    useCdn: false,
  })

  client.withConfig = () => client
  client.getDataUrl = (operation: string, targetPath = '') =>
    `/v2025-02-19/data/${operation}/test/${targetPath}`
  client.request = runRequest
  client.fetch = runFetch
  client.observable.fetch = ((query: string, params?: Record<string, unknown>) =>
    from(runFetch(query, params))) as SanityClient['observable']['fetch']

  return client
}

function normalizeMarkerSnapshot(markers: readonly ValidationMarker[]) {
  return [...markers]
    .map((m) => ({
      level: m.level,
      message: m.message,
      path: m.path,
      code: (m as {code?: string}).code,
      details: (m as {details?: unknown}).details,
    }))
    .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)))
}

function runWorkerValidation(
  bundleFile: string,
  manifestTypes: ManifestSchemaType[],
  client: SanityClient,
  requests: Array<{
    document: SanityDocument
    mode: 'server' | 'studio'
    validateReferenceTypes?: boolean
  }>,
): Promise<Array<{result: DocumentValidationResult; diagnostics: unknown}>> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(WORKER_SCRIPT_PATH, {
      workerData: {bundleFile, manifestTypes},
    })

    const results: Array<{result: DocumentValidationResult; diagnostics: unknown}> = Array.from({
      length: requests.length,
    })
    let remaining = requests.length

    worker.on('error', (err) => {
      void worker.terminate()
      reject(err)
    })

    worker.on('message', async (msg) => {
      if (msg?.type === 'rpc-request') {
        try {
          let result: unknown
          if (msg.method === 'fetch') {
            result = await client.fetch(msg.payload.query, msg.payload.params, msg.payload.options)
          } else if (msg.method === 'request') {
            result = await client.request({
              url: msg.payload.url,
              query: msg.payload.query,
            })
          } else {
            throw new Error(`Unknown RPC method: ${msg.method}`)
          }
          worker.postMessage({type: 'rpc-response', id: msg.id, result})
        } catch (err) {
          worker.postMessage({
            type: 'rpc-response',
            id: msg.id,
            error: err instanceof Error ? err.message : String(err),
          })
        }
        return
      }

      if (msg?.type === 'validate-error') {
        void worker.terminate()
        reject(new Error(msg.error))
        return
      }

      if (msg?.type === 'validate-result') {
        results[msg.id] = {result: msg.result, diagnostics: msg.diagnostics}
        remaining -= 1
        if (remaining === 0) {
          void worker.terminate()
          resolve(results)
        }
      }
    })

    for (let i = 0; i < requests.length; i++) {
      const req = requests[i]!
      worker.postMessage({
        type: 'validate',
        id: i,
        document: req.document,
        mode: req.mode,
        validateReferenceTypes: req.validateReferenceTypes,
      })
    }
  })
}

describe('Mode 1 end-to-end headless validation parity', () => {
  let httpServer: http.Server
  let baseUrl = ''
  let bundleTempDir = ''
  let selfContainedBundleFile = ''

  const datasetRecords: DatasetFixtureRecord[] = [
    {
      _id: 'author-verified',
      _type: 'author',
      slug: {current: 'jane-doe'},
      verified: true,
      role: 'staff',
    },
    {
      _id: 'author-unverified',
      _type: 'author',
      slug: {current: 'new-writer'},
      verified: false,
      role: 'guest',
    },
    {
      _id: 'article-existing',
      _type: 'article',
      slug: {current: 'taken-slug'},
    },
  ]

  beforeAll(async () => {
    httpServer = http.createServer((req, res) => {
      if (req.url === '/ok') {
        res.writeHead(200, {'content-type': 'application/json'})
        res.end(JSON.stringify({valid: true}))
        return
      }
      if (req.url === '/reject') {
        res.writeHead(200, {'content-type': 'application/json'})
        res.end(JSON.stringify({valid: false, reason: 'Compliance service rejected claim'}))
        return
      }
      res.writeHead(500, {'content-type': 'application/json'})
      res.end(JSON.stringify({error: 'Service unavailable'}))
    })

    await new Promise<void>((resolve) => {
      httpServer.listen(0, '127.0.0.1', () => resolve())
    })
    const addr = httpServer.address()
    if (!addr || typeof addr === 'string') {
      throw new Error('Failed to bind local verification HTTP server')
    }
    baseUrl = `http://127.0.0.1:${addr.port}`

    bundleTempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanity-val-bundle-'))
    const buildResult = await buildValidationBundle({
      rootDir: STUDIO_FIXTURES_DIR,
      mode: 'self-contained',
      platform: 'neutral',
      outDir: bundleTempDir,
    })
    selfContainedBundleFile = buildResult.minifiedOutFile!
  })

  afterAll(async () => {
    await new Promise<void>((resolve) => httpServer.close(() => resolve()))
    if (bundleTempDir) {
      await fs.rm(bundleTempDir, {recursive: true, force: true})
    }
  })

  it('produces 100% identical sync + async + PT + GROQ + HTTP markers across Studio, plain Node bundle, and real node:worker_threads Worker', async () => {
    const client = createInMemorySanityClient(datasetRecords)

    // 1. Studio full-compiled baseline (with React/UI components intact)
    const studioSchema = createSchema({
      name: 'default',
      types: fixtureSchemaTypes,
    })

    // 2. Serialized manifest types (zero UI functions/JSX)
    const manifestTypes = extractManifestSchemaTypes(studioSchema)

    // 3. Load the Rolldown-emitted standalone ESM bundle directly in plain Node
    const importedBundle = await import(pathToFileURL(selfContainedBundleFile).href)
    const nodeRunner = importedBundle.createHeadlessValidator(manifestTypes)

    // Assert conditional `hidden` from `article.tsx` was safely sanitized instead of crashing
    expect(nodeRunner.diagnostics.strippedConditionalHiddenPaths).toContain('article.publishWindow')
    expect(nodeRunner.diagnostics.unextractedCustomValidatorPaths).toEqual([])
    expect(nodeRunner.diagnostics.moduleTypes.sort()).toEqual(['article', 'author', 'seoFields'])

    const validArticle: SanityDocument = {
      _id: 'article-good',
      _type: 'article',
      _createdAt: '2025-03-01T00:00:00Z',
      _updatedAt: '2025-03-10T10:00:00Z',
      _rev: 'rev-1',
      title: 'Composable Content Architecture',
      slug: {_type: 'slug', current: 'composable-content-architecture'},
      featured: true,
      summary: 'A concise architectural summary for headless validation.',
      readingTimeMinutes: 8,
      rating: 4.5,
      status: 'published',
      publishDate: '2025-03-10',
      publishedAt: '2025-03-10T10:00:00Z',
      showAdvanced: false,
      publishWindow: {start: '2025-03-01', end: '2025-04-01'},
      contact: {email: 'editor@sanity.io', backupHandle: '@sanity_io'},
      author: {_type: 'reference', _ref: 'author-verified'},
      seo: {
        metaTitle: 'Composable Content Architecture Guide',
        canonicalUrl: 'https://www.sanity.io/blog/composable-content',
        noindex: false,
      },
      tags: ['architecture', 'validation'],
      body: [
        {
          _type: 'block',
          _key: 'b1',
          style: 'normal',
          markDefs: [{_type: 'link', _key: 'm1', href: 'https://www.sanity.io', blank: true}],
          children: [
            {_type: 'span', _key: 's1', text: 'Read more on ', marks: []},
            {_type: 'span', _key: 's2', text: 'Sanity', marks: ['m1']},
            {_type: 'callout', _key: 'c1', tone: 'info', message: 'Helpful tip for editors.'},
          ],
        },
        {
          _type: 'figure',
          _key: 'f1',
          assetUrl: 'https://cdn.sanity.io/images/demo/pic.png',
          caption: 'Architecture overview diagram',
        },
      ],
      verificationUrl: `${baseUrl}/ok`,
    }

    const failingArticle: SanityDocument = {
      _id: 'article-bad',
      _type: 'article',
      _createdAt: '2025-03-01T00:00:00Z',
      _updatedAt: '2025-03-10T10:00:00Z',
      _rev: 'rev-2',
      title: 'TODO', // too short (<5) AND triggers warning for 'TODO'
      slug: {_type: 'slug', current: 'taken-slug'}, // collides in mock dataset via GROQ isUnique!
      featured: true, // triggers document-level cross-field rule because summary is missing!
      readingTimeMinutes: 2.5, // fails integer()
      rating: 4.55, // fails precision(1)
      status: 'published', // triggers publishedAt cross-field custom rule
      publishDate: '2023-01-01', // fails min('2024-01-01')
      showAdvanced: false, // `publishWindow` had conditional hidden; sanitized cleanly & still validated
      publishWindow: {start: '2025-05-10', end: '2025-05-01'}, // fails Rule.valueOfField('start') AND context.parent warning
      contact: {email: 'not-an-email', backupHandle: 'ftp://invalid.example.com'}, // fails Rule.fields + Rule.either
      author: {_type: 'reference', _ref: 'author-unverified'}, // fails async getClient GROQ check (unverified)!
      seo: {
        metaTitle: 'Short', // fails warning <10
        canonicalUrl: 'ftp://bad.example.com', // fails uri scheme
        noindex: true, // triggers info marker
      },
      tags: ['ok', 'ok'], // fails unique()
      body: [
        {
          _type: 'block',
          _key: 'b-bad',
          style: 'normal',
          markDefs: [{_type: 'link', _key: 'm-bad', href: 'ftp://unsupported.invalid'}],
          children: [
            {
              _type: 'span',
              _key: 's-bad',
              text: 'Contains BANNED_PHRASE inside text',
              marks: ['m-bad'],
            },
            {_type: 'callout', _key: 'c-bad', tone: 'caution', message: 'no'}, // < 5 chars
          ],
        },
        {
          _type: 'figure',
          _key: 'f-bad',
          caption: 'no', // < 4 chars
        },
      ],
      verificationUrl: `${baseUrl}/reject`, // triggers external async HTTP rejection!
      unexpectedExtraField: 'should-warn-in-server-mode',
    }

    const incompleteHttpArticle: SanityDocument = {
      ...validArticle,
      _id: 'article-http-500',
      verificationUrl: `${baseUrl}/error`, // returns HTTP 500 -> complete: false!
    }

    const docs = [
      {name: 'valid', doc: validArticle},
      {name: 'failing', doc: failingArticle},
      {name: 'incomplete-http', doc: incompleteHttpArticle},
    ]

    // Compare BOTH 'server' (environment: 'cli', validateReferenceTypes: true)
    // AND 'studio' (environment: 'studio', validateReferenceTypes: false) parity!
    const workerRequests = [
      ...docs.map((d) => ({
        document: d.doc,
        mode: 'server' as const,
        validateReferenceTypes: true,
      })),
      ...docs.map((d) => ({
        document: d.doc,
        mode: 'studio' as const,
        validateReferenceTypes: false,
      })),
    ]

    const workerOutputs = await runWorkerValidation(
      selfContainedBundleFile,
      manifestTypes,
      client,
      workerRequests,
    )

    for (let i = 0; i < docs.length; i++) {
      const {name, doc} = docs[i]!

      // A. Server mode ('cli') parity: Studio @sanity/validation vs Node bundle vs Worker bundle
      const baselineServer = await validateDocument({
        document: doc,
        schema: studioSchema,
        client,
        validateReferenceTypes: true,
        customValidation: true,
      })
      const nodeServer: DocumentValidationResult = await nodeRunner.validate({
        document: doc,
        client,
        mode: 'server',
        validateReferenceTypes: true,
      })
      const workerServer = workerOutputs[i]!.result

      expect(nodeServer.complete, `[${name}/server] node complete`).toBe(baselineServer.complete)
      expect(normalizeMarkerSnapshot(nodeServer.markers), `[${name}/server] node markers`).toEqual(
        normalizeMarkerSnapshot(baselineServer.markers),
      )

      expect(workerServer.complete, `[${name}/server] worker complete`).toBe(
        baselineServer.complete,
      )
      expect(
        normalizeMarkerSnapshot(workerServer.markers),
        `[${name}/server] worker markers`,
      ).toEqual(normalizeMarkerSnapshot(baselineServer.markers))

      // B. Studio mode ('studio') parity: evaluateDocumentInternal vs Node bundle vs Worker bundle
      const baselineStudio = await evaluateDocumentInternal({
        document: doc,
        schema: studioSchema,
        environment: 'studio',
        getClient: ({apiVersion}) => client.withConfig({apiVersion}),
        validateReferenceTypes: false,
        customValidation: true,
      })
      const nodeStudio: DocumentValidationResult = await nodeRunner.validate({
        document: doc,
        client,
        mode: 'studio',
        validateReferenceTypes: false,
      })
      const workerStudio = workerOutputs[docs.length + i]!.result

      expect(nodeStudio.complete, `[${name}/studio] node complete`).toBe(baselineStudio.complete)
      expect(normalizeMarkerSnapshot(nodeStudio.markers), `[${name}/studio] node markers`).toEqual(
        normalizeMarkerSnapshot(baselineStudio.markers),
      )

      expect(workerStudio.complete, `[${name}/studio] worker complete`).toBe(
        baselineStudio.complete,
      )
      expect(
        normalizeMarkerSnapshot(workerStudio.markers),
        `[${name}/studio] worker markers`,
      ).toEqual(normalizeMarkerSnapshot(baselineStudio.markers))
    }

    // Sanity check exact expected outcomes on valid / failing / HTTP-500 documents
    const validRes = workerOutputs[0]!.result
    expect(validRes.complete).toBe(true)
    expect(validRes.markers).toEqual([])

    const failingRes = workerOutputs[1]!.result
    expect(failingRes.complete).toBe(true)
    const messages = failingRes.markers.map((m) => m.message)
    expect(messages).toContain('Featured articles must include a summary')
    expect(messages).toContain('Headline still contains "TODO"')
    expect(messages).toContain('Slug is already in use')
    expect(messages).toContain('publishedAt timestamp is required when status is published')
    expect(messages).toContain('Window end cannot be earlier than start')
    expect(messages).toContain('Referenced author must be verified before attaching to an article')
    expect(messages).toContain('Portable Text contains prohibited phrase')
    expect(messages).toContain('Compliance service rejected claim')
    // Unknown field warning present in server mode (`environment: 'cli'`)
    expect(
      failingRes.markers.some((m) => m.code === validationMarkerCodes.objectUnknownField),
    ).toBe(true)
    // Absent in studio mode (`environment: 'studio'`)
    expect(
      workerOutputs[4]!.result.markers.some(
        (m) => m.code === validationMarkerCodes.objectUnknownField,
      ),
    ).toBe(false)

    // Reference target type mismatch (`article-existing` is _type: 'article', not 'author')
    // and validateMany batch parity
    const wrongRefDoc: SanityDocument = {
      ...validArticle,
      _id: 'article-wrong-ref',
      author: {_type: 'reference', _ref: 'article-existing'},
    }
    const batchBaseline = await validateDocuments({
      documents: [validArticle, wrongRefDoc],
      schema: studioSchema,
      client,
      validateReferenceTypes: true,
      customValidation: true,
    })
    const batchNode: DocumentValidationResult[] = await nodeRunner.validateMany({
      documents: [validArticle, wrongRefDoc],
      client,
      mode: 'server',
      validateReferenceTypes: true,
    })
    expect(batchNode.length).toBe(2)
    expect(
      batchNode[1]!.markers.some(
        (m) => m.code === validationMarkerCodes.referenceTargetTypeMismatch,
      ),
    ).toBe(true)
    expect(normalizeMarkerSnapshot(batchNode[0]!.markers)).toEqual(
      normalizeMarkerSnapshot(batchBaseline[0]!.markers),
    )
    expect(normalizeMarkerSnapshot(batchNode[1]!.markers)).toEqual(
      normalizeMarkerSnapshot(batchBaseline[1]!.markers),
    )

    const httpErrRes = workerOutputs[2]!.result
    expect(httpErrRes.complete).toBe(false)
    expect(httpErrRes.markers.some((m) => m.message.includes('HTTP 500'))).toBe(true)
  })

  it('throws clear errors for orphan validation paths and unextracted inline Rule.custom() validators', () => {
    const studioSchema = createSchema({
      name: 'default',
      types: fixtureSchemaTypes,
    })
    const manifestTypes = extractManifestSchemaTypes(studioSchema)

    // 1. Orphan path
    const orphanMod = defineValidationModule({
      type: 'article',
      fields: {
        nonExistentField: (Rule) => Rule.required(),
      },
    })
    expect(() => hydrateValidationSchema({manifestTypes, modules: [orphanMod]})).toThrow(
      /Orphan validation path "article\.nonExistentField"/,
    )

    // 2. Named object nested path hint (`seo` references named type `seoFields`)
    const wrongOwnerMod = defineValidationModule({
      type: 'article',
      fields: {
        'seo.metaTitle': (Rule) => Rule.required(),
      },
    })
    expect(() => hydrateValidationSchema({manifestTypes, modules: [wrongOwnerMod]})).toThrow(
      /references named schema type "seoFields"/,
    )

    // 3. Inline `Rule.custom()` left inside Studio schema without a `*.validation.ts` entry
    expect(() =>
      hydrateValidationSchema({
        manifestTypes,
        modules: [],
        strictCustomExtraction: true,
      }),
    ).toThrow(/inline custom\/media validator/)
  })

  it('detects custom validators nested in all/either constraints and rejects ambiguous array members', () => {
    const nestedCustom: ManifestSchemaType[] = [
      {
        name: 'note',
        type: 'document',
        fields: [
          {
            name: 'title',
            type: 'string',
            validation: [
              {
                level: 'error',
                rules: [
                  {
                    flag: 'either',
                    constraint: [{_level: 'error', _rules: [{flag: 'custom'}]}],
                  },
                ],
              },
            ],
          },
        ],
      } as unknown as ManifestSchemaType,
    ]
    expect(() => hydrateValidationSchema({manifestTypes: nestedCustom, modules: []})).toThrow(
      /note\.title/,
    )

    const ambiguousMembers: ManifestSchemaType[] = [
      {
        name: 'page',
        type: 'document',
        fields: [
          {
            name: 'blocks',
            type: 'array',
            of: [
              {name: 'first', type: 'object', fields: [{name: 'label', type: 'string'}]},
              {name: 'second', type: 'object', fields: [{name: 'label', type: 'string'}]},
            ],
          },
        ],
      } as unknown as ManifestSchemaType,
    ]
    const ambiguousMod = defineValidationModule({
      type: 'page',
      fields: {'blocks[object].label': (Rule) => Rule.required()},
    })
    expect(() =>
      hydrateValidationSchema({manifestTypes: ambiguousMembers, modules: [ambiguousMod]}),
    ).toThrow(/Ambiguous validation path/)

    const namedMod = defineValidationModule({
      type: 'page',
      fields: {'blocks[second].label': (Rule) => Rule.required()},
    })
    expect(
      hydrateValidationSchema({manifestTypes: ambiguousMembers, modules: [namedMod]}).diagnostics
        .hydratedPathCount,
    ).toBe(1)
  })
})
