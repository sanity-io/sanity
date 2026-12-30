import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'

import {SanityClient} from '@sanity/client'
import {Schema} from '@sanity/schema'
import {builtinTypes} from '@sanity/schema/_internal'
import {type SanityDocument} from '@sanity/types'
import {type DocumentValidationResult, validateDocument} from '@sanity/validation'
import {afterAll, beforeAll, describe, expect, test} from 'vitest'

import {schemaTypes as baselineSchemaTypes} from '../fixtures/blog-studio/schema'
import {buildStudioTarget, buildValidationOnlyTarget} from '../src/rolldown/buildTargets'
import {ValidationWorkerProxy} from '../src/runtime/workerProxy'

const PKG_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const BLOG_SCHEMA_DIR = path.join(PKG_DIR, 'fixtures/blog-studio/schema')
const BLOG_SCHEMA_ENTRY = path.join(BLOG_SCHEMA_DIR, 'index.ts')

function installFetchStub(): () => void {
  const originalFetch = globalThis.fetch
  globalThis.fetch = (async (input: string | URL | Request) => {
    const rawUrl =
      typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
    const parsed = new URL(rawUrl)
    const slug = parsed.searchParams.get('slug') ?? ''
    const allowed = slug !== 'forbidden-slug' && slug !== 'reserved'
    return new Response(JSON.stringify({allowed}), {
      status: 200,
      headers: {'content-type': 'application/json'},
    })
  }) as typeof fetch

  return () => {
    globalThis.fetch = originalFetch
  }
}

interface MockDataset {
  docsById: Map<string, SanityDocument>
}

function createDataset(): MockDataset {
  const docs: SanityDocument[] = [
    {
      _id: 'author-verified',
      _type: 'author',
      _createdAt: '2026-01-01T00:00:00Z',
      _updatedAt: '2026-01-01T00:00:00Z',
      _rev: '1',
      name: 'Ada Lovelace',
      handle: 'ada-lovelace',
      email: 'ada@example.test',
      role: 'staff',
      verified: true,
    },
    {
      _id: 'author-unverified',
      _type: 'author',
      _createdAt: '2026-01-01T00:00:00Z',
      _updatedAt: '2026-01-01T00:00:00Z',
      _rev: '1',
      name: 'Grace Hopper',
      handle: 'grace-hopper',
      email: 'grace@example.test',
      role: 'guest',
      verified: false,
    },
    {
      _id: 'cat-engineering',
      _type: 'category',
      _createdAt: '2026-01-01T00:00:00Z',
      _updatedAt: '2026-01-01T00:00:00Z',
      _rev: '1',
      title: 'Engineering',
      tier: 'core',
      minPriority: 1,
      maxPriority: 10,
    },
    {
      _id: 'existing-article',
      _type: 'article',
      _createdAt: '2026-01-01T00:00:00Z',
      _updatedAt: '2026-01-01T00:00:00Z',
      _rev: '1',
      title: 'Existing Published Article',
      slug: {_type: 'slug', current: 'taken-slug'},
    },
  ]
  return {
    docsById: new Map(docs.map((doc) => [doc._id, doc])),
  }
}

function createMockClient(dataset: MockDataset): SanityClient {
  return new SanityClient(
    async (reqOpts: {url: string}) => {
      const parsedUrl = new URL(reqOpts.url)
      const query = parsedUrl.searchParams.get('query') ?? ''
      const readParam = (name: string): unknown => {
        const raw = parsedUrl.searchParams.get(`$${name}`)
        return raw !== null ? JSON.parse(raw) : undefined
      }

      if (query.includes('*[_id in $ids]')) {
        const idsParam = readParam('ids')
        const ids = Array.isArray(idsParam) ? idsParam.map(String) : []
        const found = ids
          .map((id) => dataset.docsById.get(id))
          .filter((doc): doc is SanityDocument => Boolean(doc))
          .map((doc) => ({_id: doc._id, _type: doc._type}))
        return {result: found}
      }

      if (query.includes('*[_id == $id][0].verified')) {
        const id = String(readParam('id') ?? '')
        const doc = dataset.docsById.get(id)
        const verified = doc && typeof doc.verified === 'boolean' ? doc.verified : null
        return {result: verified}
      }

      if (query.includes('count(*[_type == "article" && slug.current == $slug')) {
        const slug = String(readParam('slug') ?? '')
        const id = String(readParam('id') ?? '')
        const draftId = String(readParam('draftId') ?? '')
        let count = 0
        for (const doc of dataset.docsById.values()) {
          if (doc._type !== 'article') continue
          if (doc._id === id || doc._id === draftId) continue
          const docSlug = (doc.slug as {current?: string} | undefined)?.current
          if (docSlug === slug) {
            count++
          }
        }
        return {result: count}
      }

      throw new Error(`Unexpected GROQ query in parity mock: ${query}`)
    },
    {
      projectId: 'outliner-parity',
      dataset: 'test',
      apiVersion: '2025-01-01',
      useCdn: false,
    },
  )
}

function normalizeValidationResult(res: {
  status: string
  complete: boolean
  markers: Array<{
    level: string
    message: string
    path: unknown[]
  }>
}) {
  const markers = res.markers
    .map((m) => ({
      level: m.level,
      message: m.message,
      path: m.path,
    }))
    .toSorted((a, b) => {
      const pa = JSON.stringify(a.path)
      const pb = JSON.stringify(b.path)
      if (pa !== pb) return pa.localeCompare(pb)
      if (a.level !== b.level) return a.level.localeCompare(b.level)
      return a.message.localeCompare(b.message)
    })

  return {
    status: res.status,
    complete: res.complete,
    markers,
  }
}

describe('Validation marker parity across Baseline Studio, Validation-Only ESM, and Web Worker', () => {
  let tempDir: string
  let restoreFetch: () => void
  let baselineSchema: ReturnType<typeof Schema.compile>
  let validationOnlyModule: {
    getValidationSchema: () => ReturnType<typeof Schema.compile>
    validate: (opts: Record<string, unknown>) => Promise<DocumentValidationResult>
  }
  let workerProxy: ValidationWorkerProxy
  let studioTransformedSchema: ReturnType<typeof Schema.compile> | undefined

  const dataset = createDataset()
  const mockClient = createMockClient(dataset)
  const getDocumentExists = async ({id}: {id: string}) =>
    dataset.docsById.has(id.replace(/^drafts\./, ''))

  beforeAll(async () => {
    restoreFetch = installFetchStub()
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanity-outliner-parity-'))

    const builtinSchema = Schema.compile({name: 'builtin', types: builtinTypes})
    baselineSchema = Schema.compile({
      name: 'default',
      parent: builtinSchema,
      types: baselineSchemaTypes,
    })

    const valOnlyDir = path.join(tempDir, 'val-only')
    const valOnlyRes = await buildValidationOnlyTarget({
      schemaEntry: BLOG_SCHEMA_ENTRY,
      schemaRootDir: BLOG_SCHEMA_DIR,
      packageAnchorDir: PKG_DIR,
      outDir: valOnlyDir,
    })
    expect(valOnlyRes.purityAudit.passed).toBe(true)
    validationOnlyModule = await import(valOnlyRes.minifiedOutputPath!)

    const studioOutDir = path.join(tempDir, 'studio-worker')
    const studioRes = await buildStudioTarget({
      schemaEntry: BLOG_SCHEMA_ENTRY,
      schemaRootDir: BLOG_SCHEMA_DIR,
      packageAnchorDir: PKG_DIR,
      outDir: studioOutDir,
      emitWorker: true,
    })

    // Preload script that stubs globalThis.fetch inside the worker_threads isolate
    const workerFetchStubPath = path.join(tempDir, 'worker-fetch-stub.mjs')
    fs.writeFileSync(
      workerFetchStubPath,
      `const origFetch = globalThis.fetch;
globalThis.fetch = async (input) => {
  const rawUrl = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
  const parsed = new URL(rawUrl);
  const slug = parsed.searchParams.get('slug') ?? '';
  const allowed = slug !== 'forbidden-slug' && slug !== 'reserved';
  return new Response(JSON.stringify({ allowed }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
};
`,
      'utf8',
    )

    workerProxy = new ValidationWorkerProxy(
      path.join(studioOutDir, studioRes.workerChunk!.fileName),
      ['--import', pathToFileURL(workerFetchStubPath).href],
    )

    // Verify the studio bundle preserves UI metadata and compiles under Vitest
    const studioLocalTmp = fs.mkdtempSync(path.join(PKG_DIR, '.tmp-parity-studio-'))
    try {
      const localStudioRes = await buildStudioTarget({
        schemaEntry: BLOG_SCHEMA_ENTRY,
        schemaRootDir: BLOG_SCHEMA_DIR,
        packageAnchorDir: PKG_DIR,
        outDir: studioLocalTmp,
        emitWorker: false,
      })
      const studioMod = await import(path.join(studioLocalTmp, localStudioRes.studioChunk.fileName))
      studioTransformedSchema = Schema.compile({
        name: 'default',
        parent: builtinSchema,
        types: studioMod.schemaTypes,
      })
    } finally {
      fs.rmSync(studioLocalTmp, {recursive: true, force: true})
    }
  }, 60_000)

  afterAll(async () => {
    restoreFetch()
    if (workerProxy) {
      await workerProxy.close()
    }
    if (tempDir) {
      fs.rmSync(tempDir, {recursive: true, force: true})
    }
  })

  async function assertFourWayParity(doc: SanityDocument) {
    const baseline = normalizeValidationResult(
      await validateDocument({
        document: doc,
        schema: baselineSchema,
        client: mockClient,
        getDocumentExists,
        customValidation: true,
      }),
    )

    const valOnly = normalizeValidationResult(
      await validationOnlyModule.validate({
        document: doc,
        client: mockClient,
        getDocumentExists,
        customValidation: true,
      }),
    )

    const worker = normalizeValidationResult(
      await workerProxy.validate({
        document: doc,
        client: mockClient,
        getDocumentExists,
        customValidation: true,
      }),
    )

    expect(valOnly).toEqual(baseline)
    expect(worker).toEqual(baseline)

    if (studioTransformedSchema) {
      const transformedStudio = normalizeValidationResult(
        await validateDocument({
          document: doc,
          schema: studioTransformedSchema,
          client: mockClient,
          getDocumentExists,
          customValidation: true,
        }),
      )
      expect(transformedStudio).toEqual(baseline)
    }

    return baseline
  }

  test(
    'valid article passes with zero markers across all runtimes',
    {timeout: 30_000},
    async () => {
      const doc: SanityDocument = {
        _id: 'article-valid-1',
        _type: 'article',
        _createdAt: '2026-01-01T00:00:00Z',
        _updatedAt: '2026-01-01T00:00:00Z',
        _rev: '1',
        title: 'Deterministic Schema Outlining with Rolldown',
        slug: {_type: 'slug', current: 'deterministic-schema-outlining'},
        lowestTemperature: -10,
        highestTemperature: 25,
        editorialCode: 'ED-0042',
        featuredRank: 3,
        author: {_type: 'reference', _ref: 'author-verified'},
        categories: [{_key: 'c1', _type: 'reference', _ref: 'cat-engineering'}],
        seo: {
          metaTitle: 'Schema Outlining Overview',
          metaDescription: 'How function outlining isolates validation chunks cleanly.',
        },
        body: [
          {
            _key: 'b1',
            _type: 'block',
            style: 'normal',
            markDefs: [
              {
                _key: 'lnk1',
                _type: 'link',
                href: 'https://sanity.io/docs',
              },
            ],
            children: [
              {
                _key: 's1',
                _type: 'span',
                marks: ['lnk1'],
                text: 'Sanity schemas compile cleanly across server and worker runtimes.',
              },
            ],
          },
        ],
      }

      const res = await assertFourWayParity(doc)
      expect(res.status).toBe('passed')
      expect(res.complete).toBe(true)
      expect(res.markers).toEqual([])
    },
  )

  test(
    'cross-field Rule.valueOfField, regex, method shorthand, forbidden terms, and nested seo rules produce identical error markers',
    {timeout: 30_000},
    async () => {
      const doc: SanityDocument = {
        _id: 'article-sync-fail',
        _type: 'article',
        _createdAt: '2026-01-01T00:00:00Z',
        _updatedAt: '2026-01-01T00:00:00Z',
        _rev: '1',
        title: 'Lorem Ipsum Headline',
        slug: {_type: 'slug', current: 'ok-slug-sync-test'},
        lowestTemperature: 30,
        highestTemperature: 10,
        editorialCode: 'INVALID-99',
        featuredRank: 15,
        author: {_type: 'reference', _ref: 'author-verified'},
        categories: [{_key: 'c1', _type: 'reference', _ref: 'cat-engineering'}],
        seo: {
          metaTitle:
            'This title is TBD and also deliberately exceeds sixty characters by a wide margin',
          metaDescription: 'Valid description',
        },
        body: [
          {
            _key: 'b1',
            _type: 'block',
            style: 'normal',
            markDefs: [],
            children: [
              {
                _key: 's1',
                _type: 'span',
                marks: [],
                text: 'Enough words in this paragraph.',
              },
            ],
          },
        ],
      }

      const res = await assertFourWayParity(doc)
      expect(res.status).toBe('failed')
      expect(res.complete).toBe(true)
      expect(res.markers.map((m) => m.path)).toEqual([
        ['editorialCode'],
        ['featuredRank'],
        ['highestTemperature'],
        ['seo', 'metaTitle'],
        ['seo', 'metaTitle'],
        ['title'],
      ])
    },
  )

  test(
    'Portable Text word count, block-level FIXME validator, and link annotation URI rules match 100%',
    {timeout: 30_000},
    async () => {
      const doc: SanityDocument = {
        _id: 'article-pt-fail',
        _type: 'article',
        _createdAt: '2026-01-01T00:00:00Z',
        _updatedAt: '2026-01-01T00:00:00Z',
        _rev: '1',
        title: 'Portable Text Edge Case Check',
        slug: {_type: 'slug', current: 'pt-edge-case-check'},
        lowestTemperature: 0,
        highestTemperature: 10,
        editorialCode: 'ED-1234',
        author: {_type: 'reference', _ref: 'author-verified'},
        categories: [{_key: 'c1', _type: 'reference', _ref: 'cat-engineering'}],
        body: [
          {
            _key: 'b1',
            _type: 'block',
            style: 'normal',
            markDefs: [
              {
                _key: 'badlnk',
                _type: 'link',
                href: 'ftp://insecure.example.test',
              },
            ],
            children: [
              {
                _key: 's1',
                _type: 'span',
                marks: ['badlnk'],
                text: 'FIXME',
              },
            ],
          },
        ],
      }

      const res = await assertFourWayParity(doc)
      expect(res.status).toBe('failed')
      expect(res.markers.some((m) => m.message.includes('at least 3 words'))).toBe(true)
      expect(res.markers.some((m) => m.message.includes('FIXME'))).toBe(true)
      expect(
        res.markers.some(
          (m) => Array.isArray(m.path) && m.path.includes('markDefs') && m.path.includes('href'),
        ),
      ).toBe(true)
    },
  )

  test(
    'async GROQ getClient, getDocumentExists, and slug.options.isUnique (GROQ + fetch) match across Node and Worker RPC',
    {timeout: 30_000},
    async () => {
      const unverifiedAndTakenSlug: SanityDocument = {
        _id: 'article-async-1',
        _type: 'article',
        _createdAt: '2026-01-01T00:00:00Z',
        _updatedAt: '2026-01-01T00:00:00Z',
        _rev: '1',
        title: 'Valid Editorial Headline',
        slug: {_type: 'slug', current: 'taken-slug'},
        lowestTemperature: 5,
        highestTemperature: 15,
        editorialCode: 'ED-9001',
        author: {_type: 'reference', _ref: 'author-unverified'},
        categories: [{_key: 'missing1', _type: 'reference', _ref: 'missing-cat'}],
        body: [
          {
            _key: 'b1',
            _type: 'block',
            style: 'normal',
            markDefs: [],
            children: [
              {
                _key: 's1',
                _type: 'span',
                marks: [],
                text: 'Valid body paragraph with sufficient length.',
              },
            ],
          },
        ],
      }

      const res1 = await assertFourWayParity(unverifiedAndTakenSlug)
      expect(res1.status).toBe('failed')
      expect(res1.markers.some((m) => m.message.includes('verified before publishing'))).toBe(true)
      expect(res1.markers.some((m) => m.path.join('.') === 'slug')).toBe(true)
      expect(res1.markers.some((m) => m.path.includes('categories'))).toBe(true)

      const policyBlockedSlug: SanityDocument = {
        ...unverifiedAndTakenSlug,
        _id: 'article-async-2',
        slug: {_type: 'slug', current: 'forbidden-slug'},
        author: {_type: 'reference', _ref: 'author-verified'},
        categories: [{_key: 'c1', _type: 'reference', _ref: 'cat-engineering'}],
      }

      const res2 = await assertFourWayParity(policyBlockedSlug)
      expect(res2.status).toBe('failed')
      expect(res2.markers.map((m) => m.path)).toEqual([['slug']])
    },
  )

  test(
    'author, category, hidden field preservation, and Studio UI preservation maintain 100% parity',
    {timeout: 30_000},
    async () => {
      const badAuthor: SanityDocument = {
        _id: 'author-bad',
        _type: 'author',
        _createdAt: '2026-01-01T00:00:00Z',
        _updatedAt: '2026-01-01T00:00:00Z',
        _rev: '1',
        name: 'A',
        handle: 'INVALID_tbd',
        email: 'not-an-email',
        role: 'intern',
      }
      const authorRes = await assertFourWayParity(badAuthor)
      expect(authorRes.status).toBe('failed')
      expect(authorRes.markers.length).toBeGreaterThanOrEqual(4)

      const badCategory: SanityDocument = {
        _id: 'cat-bad',
        _type: 'category',
        _createdAt: '2026-01-01T00:00:00Z',
        _updatedAt: '2026-01-01T00:00:00Z',
        _rev: '1',
        title: 'Ops',
        tier: 'core',
        minPriority: 10,
        maxPriority: 2,
      }
      const catRes = await assertFourWayParity(badCategory)
      expect(catRes.status).toBe('failed')
      expect(catRes.markers.map((m) => m.path)).toEqual([['maxPriority']])

      // hidden: true field is preserved in validation-only schema metadata
      const valArticle = validationOnlyModule.getValidationSchema().get('article')
      const hiddenField = valArticle?.fields.find(
        (f: {name: string}) => f.name === 'internalLockFlag',
      )
      expect(hiddenField?.type.hidden).toBe(true)

      // transformed Studio schema retains custom UI, icons, description, and preview
      expect(studioTransformedSchema).toBeDefined()
      const baselineArticle = baselineSchema.get('article')
      const studioArticle = studioTransformedSchema!.get('article')
      expect(studioArticle && 'icon' in studioArticle).toBe(true)
      expect(studioArticle?.icon).toBe(baselineArticle?.icon)
      expect(studioArticle?.preview?.prepare).toBeTypeOf('function')
      const titleField = studioArticle?.fields.find((f: {name: string}) => f.name === 'title')
      expect(titleField?.type.components?.input).toBeTypeOf('function')
      expect(titleField?.type.description).toBeDefined()
    },
  )

  test(
    'concurrent ValidationWorkerProxy invocations correlate RPC and results cleanly',
    {timeout: 30_000},
    async () => {
      const docs: SanityDocument[] = [
        {
          _id: 'conc-1',
          _type: 'article',
          _createdAt: '2026-01-01T00:00:00Z',
          _updatedAt: '2026-01-01T00:00:00Z',
          _rev: '1',
          title: 'Concurrent Valid Article One',
          slug: {_type: 'slug', current: 'conc-1-slug'},
          lowestTemperature: -5,
          highestTemperature: 15,
          editorialCode: 'ED-1001',
          author: {_type: 'reference', _ref: 'author-verified'},
          categories: [{_key: 'c1', _type: 'reference', _ref: 'cat-engineering'}],
          body: [
            {
              _key: 'b1',
              _type: 'block',
              style: 'normal',
              markDefs: [],
              children: [
                {_key: 's1', _type: 'span', marks: [], text: 'First concurrent article body.'},
              ],
            },
          ],
        },
        {
          _id: 'conc-2',
          _type: 'article',
          _createdAt: '2026-01-01T00:00:00Z',
          _updatedAt: '2026-01-01T00:00:00Z',
          _rev: '1',
          title: 'Concurrent Unverified Author',
          slug: {_type: 'slug', current: 'taken-slug'},
          lowestTemperature: 20,
          highestTemperature: 10,
          editorialCode: 'BAD',
          author: {_type: 'reference', _ref: 'author-unverified'},
          categories: [{_key: 'c1', _type: 'reference', _ref: 'cat-engineering'}],
          body: [
            {
              _key: 'b1',
              _type: 'block',
              style: 'normal',
              markDefs: [],
              children: [
                {_key: 's1', _type: 'span', marks: [], text: 'Second concurrent article body.'},
              ],
            },
          ],
        },
        {
          _id: 'conc-3',
          _type: 'category',
          _createdAt: '2026-01-01T00:00:00Z',
          _updatedAt: '2026-01-01T00:00:00Z',
          _rev: '1',
          title: 'Design',
          tier: 'topic',
          minPriority: 1,
          maxPriority: 5,
        },
        {
          _id: 'conc-4',
          _type: 'author',
          _createdAt: '2026-01-01T00:00:00Z',
          _updatedAt: '2026-01-01T00:00:00Z',
          _rev: '1',
          name: 'Alan Turing',
          handle: 'alan-turing',
          email: 'alan@example.test',
          role: 'editor',
        },
      ]

      const [workerResults, baselineResults] = await Promise.all([
        Promise.all(
          docs.map((document) =>
            workerProxy
              .validate({
                document,
                client: mockClient,
                getDocumentExists,
                customValidation: true,
              })
              .then(normalizeValidationResult),
          ),
        ),
        Promise.all(
          docs.map((document) =>
            validateDocument({
              document,
              schema: baselineSchema,
              client: mockClient,
              getDocumentExists,
              customValidation: true,
            }).then(normalizeValidationResult),
          ),
        ),
      ])

      expect(workerResults).toEqual(baselineResults)
    },
  )
})
