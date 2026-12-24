import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {SanityClient} from '@sanity/client'
import {type SanityDocument} from '@sanity/types'
import {type DocumentValidationResult} from '@sanity/validation'
import {afterAll, beforeAll, describe, expect, test} from 'vitest'

import {buildStudioTarget, buildValidationOnlyTarget} from '../src/rolldown/buildTargets'
import {ValidationWorkerProxy} from '../src/runtime/workerProxy'

const PKG_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const SCHEMA_SOURCE = `import {defineField, defineType} from 'sanity'
export const schemaTypes = [
  defineType({
    name: 'configDoc',
    type: 'document',
    fields: [
      // No \`isUnique\`, so the built-in check runs with \`withConfig({perspective: 'raw'})\`
      defineField({name: 'slug', type: 'slug'}),
      defineField({
        name: 'chained',
        type: 'string',
        validation: (rule) =>
          rule.custom(async (value, context) => {
            if (!value) return true
            const client = context
              .getClient({apiVersion: '2024-02-02'})
              .withConfig({perspective: 'drafts'})
              .withConfig({dataset: 'other', useCdn: false})
            await client.fetch('*[_id == $id]', {id: value}, {tag: 'custom.tag', useCdn: false})
            const {projectId, dataset, perspective} = client.config()
            return [projectId, dataset, perspective].join('/')
          }),
      }),
      defineField({
        name: 'resource',
        type: 'string',
        validation: (rule) =>
          rule.custom(async (value, context) => {
            if (!value) return true
            await context
              .getClient({apiVersion: '2025-02-19'})
              .withConfig({resource: {type: 'media-library', id: value}})
              .fetch('*[0]')
            return true
          }),
      }),
      defineField({
        name: 'aborted',
        type: 'string',
        validation: (rule) =>
          rule.custom(async (value, context) => {
            if (!value) return true
            const controller = new AbortController()
            setTimeout(() => controller.abort(new Error('gave up')), 20)
            try {
              await context
                .getClient({apiVersion: '2025-02-19'})
                .fetch('*[_id == "hang"]', {}, {signal: controller.signal})
              return 'resolved'
            } catch (error) {
              return error.message
            }
          }),
      }),
      defineField({
        name: 'uncloneable',
        type: 'string',
        validation: (rule) =>
          rule.custom(async (value, context) => {
            if (!value) return true
            try {
              await context
                .getClient({apiVersion: '2025-02-19'})
                .withConfig({stega: {enabled: false, filter: () => true}})
                .fetch('*[0]')
              return 'resolved'
            } catch (error) {
              return error.name
            }
          }),
      }),
    ],
  }),
]
`

interface HostRequest {
  url: string
  query?: Record<string, unknown>
  signal?: AbortSignal
}

function createRecordingClient(respond: (request: HostRequest) => Promise<unknown> | unknown) {
  const requests: Array<{url: string; query: unknown}> = []
  const client = new SanityClient(
    async (request: HostRequest) => {
      requests.push({url: request.url, query: request.query})
      return {result: await respond(request)}
    },
    {projectId: 'abc123', dataset: 'test', apiVersion: '2025-01-01', useCdn: true},
  )
  return {client, requests}
}

describe('client configuration across the worker boundary', () => {
  let outDir: string
  let proxy: ValidationWorkerProxy
  let validateInNode: (options: Record<string, unknown>) => Promise<DocumentValidationResult>

  const getDocumentExists = async () => true
  const createDocument = (fields: Record<string, unknown>): SanityDocument => ({
    _id: 'doc-1',
    _type: 'configDoc',
    _createdAt: '2026-01-01T00:00:00Z',
    _updatedAt: '2026-01-01T00:00:00Z',
    _rev: '1',
    ...fields,
  })

  beforeAll(async () => {
    outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'outliner-worker-client-'))
    const schemaEntry = path.join(outDir, 'schema.ts')
    fs.writeFileSync(schemaEntry, SCHEMA_SOURCE, 'utf8')
    const shared = {schemaEntry, schemaRootDir: outDir, packageAnchorDir: PKG_DIR}
    const nodeBuild = await buildValidationOnlyTarget({
      ...shared,
      outDir: path.join(outDir, 'node'),
    })
    validateInNode = (await import(nodeBuild.outputPath!)).validate
    const studioDir = path.join(outDir, 'studio')
    const studioBuild = await buildStudioTarget({...shared, outDir: studioDir, emitWorker: true})
    proxy = new ValidationWorkerProxy(path.join(studioDir, studioBuild.workerChunk!.fileName))
  }, 60_000)

  afterAll(async () => {
    await proxy?.close()
    fs.rmSync(outDir, {recursive: true, force: true})
  })

  test.each([
    ['the built-in slug check', {slug: {_type: 'slug', current: 'a-slug'}}],
    ['chained withConfig and fetch options', {chained: 'x'}],
    ['a resource client', {resource: 'library-1'}],
  ])('sends the same requests and returns the same markers for %s', async (_name, fields) => {
    const node = createRecordingClient(() => true)
    const worker = createRecordingClient(() => true)
    const document = createDocument(fields)
    const nodeResult = await validateInNode({
      document,
      client: node.client,
      getDocumentExists,
      customValidation: true,
    })
    const workerResult = await proxy.validate({
      document,
      client: worker.client,
      getDocumentExists,
    })
    expect(node.requests.length).toBeGreaterThan(0)
    expect(worker.requests).toEqual(node.requests)
    expect(workerResult.markers.map((marker) => marker.message)).toEqual(
      nodeResult.markers.map((marker) => marker.message),
    )
  })

  test('forwards config that the default parity client would hide', async () => {
    const {client, requests} = createRecordingClient(() => true)
    const result = await proxy.validate({
      document: createDocument({chained: 'x'}),
      client,
      getDocumentExists,
    })
    expect(new URL(requests[0].url).pathname).toBe('/v2024-02-02/data/query/other')
    expect(requests[0].query).toMatchObject({perspective: 'drafts', tag: 'custom.tag'})
    expect(result.markers.map((marker) => marker.message)).toEqual(['abc123/other/drafts'])
  })

  test('aborts the host request when a validator aborts its signal', async () => {
    let hostSignal: AbortSignal | undefined
    const {client} = createRecordingClient(({signal}) => {
      hostSignal = signal
      return new Promise((_resolve, reject) => {
        signal?.addEventListener('abort', () => reject(signal.reason))
      })
    })
    const result = await proxy.validate({
      document: createDocument({aborted: 'x'}),
      client,
      getDocumentExists,
    })
    expect(result.markers.map((marker) => marker.message)).toEqual(['gave up'])
    await expect.poll(() => hostSignal?.aborted).toBe(true)
  })

  test('reports configuration that cannot cross to the host instead of dropping it', async () => {
    const {client, requests} = createRecordingClient(() => true)
    const result = await proxy.validate({
      document: createDocument({uncloneable: 'x'}),
      client,
      getDocumentExists,
    })
    expect(result.markers.map((marker) => marker.message)).toEqual(['DataCloneError'])
    expect(requests).toEqual([])
  })
})
