import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {SanityClient} from '@sanity/client'
import {type SanityDocument} from '@sanity/types'
import {afterAll, describe, expect, test} from 'vitest'

import {buildStudioTarget} from '../src/rolldown/buildTargets'
import {ValidationWorkerProxy, type WorkerValidationClient} from '../src/runtime/workerProxy'

const PKG_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const tempDirs: string[] = []

function writeWorker(source: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'outliner-worker-proxy-'))
  tempDirs.push(dir)
  const file = path.join(dir, 'worker.mjs')
  fs.writeFileSync(file, source, 'utf8')
  return file
}

afterAll(() => {
  for (const dir of tempDirs) {
    fs.rmSync(dir, {recursive: true, force: true})
  }
})

const document = {_id: 'd1', _type: 'doc'} as SanityDocument

describe('ValidationWorkerProxy lifecycle', () => {
  test(
    'rejects in-flight and later validations when the worker exits',
    {timeout: 15_000},
    async () => {
      const workerPath = writeWorker(`
      import {parentPort} from 'node:worker_threads'
      parentPort.postMessage({type: 'ready'})
      parentPort.on('message', () => process.exit(3))
    `)
      const proxy = new ValidationWorkerProxy(workerPath)
      await expect(proxy.validate({document})).rejects.toThrow(/exited/)
      await expect(proxy.validate({document})).rejects.toThrow(/exited/)
    },
  )

  test(
    'rejects in-flight validations when the worker throws after startup',
    {timeout: 15_000},
    async () => {
      const workerPath = writeWorker(`
      import {parentPort} from 'node:worker_threads'
      parentPort.postMessage({type: 'ready'})
      parentPort.on('message', () => {
        setImmediate(() => {
          throw new Error('boom from worker')
        })
      })
    `)
      const proxy = new ValidationWorkerProxy(workerPath)
      await expect(proxy.validate({document})).rejects.toThrow(/boom from worker/)
    },
  )

  test('rejects pending validations when the proxy is closed', {timeout: 15_000}, async () => {
    const workerPath = writeWorker(`
      import {parentPort} from 'node:worker_threads'
      parentPort.postMessage({type: 'ready'})
      parentPort.on('message', () => {})
    `)
    const proxy = new ValidationWorkerProxy(workerPath)
    const pending = proxy.validate({document})
    const settled = expect(pending).rejects.toThrow(/closed|exited/)
    await new Promise((resolve) => setTimeout(resolve, 100))
    await proxy.close()
    await settled
  })

  test(
    'fails the waiting validation when an RPC reply cannot be posted to the worker',
    {timeout: 15_000},
    async () => {
      const workerPath = writeWorker(`
      import {parentPort} from 'node:worker_threads'
      parentPort.postMessage({type: 'ready'})
      parentPort.on('message', (msg) => {
        if (msg.type === 'validate') {
          parentPort.postMessage({
            type: 'rpc',
            rpcId: 1,
            requestId: msg.requestId,
            method: 'client.fetch',
            payload: {query: '*'},
          })
        }
      })
    `)
      const unhandled: unknown[] = []
      const onUnhandled = (reason: unknown) => unhandled.push(reason)
      process.on('unhandledRejection', onUnhandled)
      try {
        const proxy = new ValidationWorkerProxy(workerPath)
        // A function cannot be structured-cloned, so posting the reply throws
        const client = {fetch: <T>() => Promise.resolve((() => 'not cloneable') as T)}
        await expect(proxy.validate({document, client})).rejects.toThrow(/clone/i)
        await new Promise((resolve) => setTimeout(resolve, 50))
        expect(unhandled).toEqual([])
        await proxy.close()
      } finally {
        process.off('unhandledRejection', onUnhandled)
      }
    },
  )

  test(
    'rejects a validation whose request cannot be posted and leaves nothing pending',
    {timeout: 15_000},
    async () => {
      const workerPath = writeWorker(`
      import {parentPort} from 'node:worker_threads'
      parentPort.postMessage({type: 'ready'})
      parentPort.on('message', () => {})
    `)
      const proxy = new ValidationWorkerProxy(workerPath)
      const uncloneable: SanityDocument = {
        _id: 'd1',
        _type: 'doc',
        _createdAt: '',
        _updatedAt: '',
        _rev: '',
        fn: () => {},
      }
      await expect(proxy.validate({document: uncloneable})).rejects.toThrow(/clone/i)
      await proxy.close()
    },
  )

  test('rejects when the worker exits before it is ready', {timeout: 15_000}, async () => {
    const workerPath = writeWorker(`process.exit(2)`)
    const proxy = new ValidationWorkerProxy(workerPath)
    await expect(proxy.validate({document})).rejects.toThrow(/exited/)
  })

  test(
    'forwards client config, fetch options, and abort signals across worker RPC',
    {timeout: 30_000},
    async () => {
      const schemaDir = fs.mkdtempSync(path.join(os.tmpdir(), 'outliner-worker-config-'))
      tempDirs.push(schemaDir)
      const schemaEntry = path.join(schemaDir, 'index.ts')
      fs.writeFileSync(
        schemaEntry,
        `export const schemaTypes = [
  {
    name: 'configDoc',
    type: 'document',
    fields: [
      {
        name: 'slug',
        type: 'slug',
      },
      {
        name: 'mediaCheck',
        type: 'string',
        validation: (rule) =>
          rule.custom(async (value, context) => {
            if (!value) return true
            const base = context.getClient({apiVersion: '2025-02-19'})
            const resourceClient = base.withConfig({
              resource: {type: 'media-library', id: 'ml-1'},
            })
            const cloned = base.clone()
            cloned.config({perspective: 'published'})
            await resourceClient.fetch(
              '*[_id == $id][0]',
              {id: value},
              {tag: 'validation.media-check', signal: context.signal},
            )
            await cloned.fetch('*[_id == $id][0]', {id: value}, {useCdn: false})
            await base.fetch('*[_id == $id][0]', {id: value})
            return true
          }),
      },
    ],
  },
]
`,
        'utf8',
      )

      const outDir = path.join(schemaDir, 'dist')
      const buildRes = await buildStudioTarget({
        schemaEntry,
        schemaRootDir: schemaDir,
        packageAnchorDir: PKG_DIR,
        outDir,
        emitWorker: true,
      })

      const calls: Array<{
        config: Record<string, unknown>
        query: string
        params?: Record<string, unknown>
        options?: Record<string, unknown>
      }> = []

      const makeRecordingClient = (
        config: Record<string, unknown> = {},
      ): WorkerValidationClient => ({
        withConfig(nextConfig) {
          return makeRecordingClient({...config, ...nextConfig})
        },
        async fetch<T = unknown>(
          query: string,
          params?: Record<string, unknown>,
          options?: Record<string, unknown>,
        ): Promise<T> {
          calls.push({config, query, params, options})
          if (query.includes('!defined(*[')) {
            return true as T
          }
          return null as T
        },
      })

      const proxy = new ValidationWorkerProxy(path.join(outDir, buildRes.workerChunk!.fileName))
      try {
        const controller = new AbortController()
        const result = await proxy.validate({
          document: {
            _id: 'doc-1',
            _type: 'configDoc',
            _createdAt: '2026-01-01T00:00:00Z',
            _updatedAt: '2026-01-01T00:00:00Z',
            _rev: '1',
            slug: {_type: 'slug', current: 'hello-world'},
            mediaCheck: 'asset-1',
          },
          client: makeRecordingClient(),
          signal: controller.signal,
        })
        expect(result.status).toBe('passed')

        const slugCall = calls.find((call) => call.query.includes('!defined(*['))
        expect(slugCall).toBeDefined()
        expect(slugCall?.config).toMatchObject({
          apiVersion: expect.any(String),
          perspective: 'raw',
        })
        expect(slugCall?.options).toMatchObject({
          tag: 'validation.slug-is-unique',
          signal: expect.any(AbortSignal),
        })

        const mediaCall = calls.find((call) => call.options?.tag === 'validation.media-check')
        expect(mediaCall).toBeDefined()
        expect(mediaCall?.config).toEqual({
          apiVersion: '2025-02-19',
          resource: {type: 'media-library', id: 'ml-1'},
        })
        expect(mediaCall?.options).toMatchObject({
          tag: 'validation.media-check',
          signal: expect.any(AbortSignal),
        })

        const clonedCall = calls.find((call) => call.options?.useCdn === false)
        expect(clonedCall).toBeDefined()
        expect(clonedCall?.config).toEqual({
          apiVersion: '2025-02-19',
          perspective: 'published',
        })

        const baseCall = calls.find(
          (call) =>
            call.query === '*[_id == $id][0]' &&
            call.options?.tag === undefined &&
            call.options?.useCdn === undefined,
        )
        expect(baseCall).toBeDefined()
        expect(baseCall?.config).toEqual({apiVersion: '2025-02-19'})

        // Verify compatibility with a real SanityClient instance
        const requestedCalls: Array<{url: string; tag?: string; perspective?: string}> = []
        const realClient = new SanityClient(
          async (reqOpts: {url: string; query?: {tag?: string; perspective?: string}}) => {
            requestedCalls.push({
              url: reqOpts.url,
              tag: reqOpts.query?.tag,
              perspective: reqOpts.query?.perspective,
            })
            return {result: true}
          },
          {
            projectId: 'worker-config-test',
            dataset: 'test',
            apiVersion: '2024-01-01',
            useCdn: false,
          },
        )

        const realClientResult = await proxy.validate({
          document: {
            _id: 'doc-2',
            _type: 'configDoc',
            _createdAt: '2026-01-01T00:00:00Z',
            _updatedAt: '2026-01-01T00:00:00Z',
            _rev: '1',
            slug: {_type: 'slug', current: 'hello-world'},
          },
          client: realClient,
        })
        expect(realClientResult.status).toBe('passed')
        const slugRequest = requestedCalls.find((call) => call.tag === 'validation.slug-is-unique')
        expect(slugRequest).toBeDefined()
        expect(slugRequest?.perspective).toBe('raw')
        expect(new URL(slugRequest!.url).pathname).not.toContain('/v2024-01-01/')
      } finally {
        await proxy.close()
      }
    },
  )

  test(
    'aborts host client.fetch when the worker RPC signal aborts',
    {timeout: 15_000},
    async () => {
      const workerPath = writeWorker(`
      import {parentPort} from 'node:worker_threads'
      parentPort.postMessage({type: 'ready'})
      parentPort.on('message', (msg) => {
        if (msg.type === 'validate') {
          parentPort.postMessage({
            type: 'rpc',
            rpcId: 1,
            requestId: msg.requestId,
            method: 'client.fetch',
            payload: {query: '*', hasSignal: true},
          })
          setTimeout(() => {
            parentPort.postMessage({type: 'rpc-abort', rpcId: 1})
            parentPort.postMessage({
              type: 'result',
              requestId: msg.requestId,
              ok: true,
              result: {status: 'passed', complete: true, markers: []},
            })
          }, 25)
        }
      })
    `)
      let aborted = false
      const client: WorkerValidationClient = {
        fetch<T = unknown>(
          _query: string,
          _params?: Record<string, unknown>,
          options?: Record<string, unknown>,
        ): Promise<T> {
          const signal = options?.signal as AbortSignal | undefined
          return new Promise<T>((_resolve, reject) => {
            signal?.addEventListener(
              'abort',
              () => {
                aborted = true
                reject(new Error('aborted'))
              },
              {once: true},
            )
          })
        },
      }
      const proxy = new ValidationWorkerProxy(workerPath)
      try {
        const result = await proxy.validate({document, client})
        expect(result.status).toBe('passed')
        expect(aborted).toBe(true)
      } finally {
        await proxy.close()
      }
    },
  )
})
