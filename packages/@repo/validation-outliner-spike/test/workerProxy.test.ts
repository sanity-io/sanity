import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import {type SanityDocument} from '@sanity/types'
import {afterAll, describe, expect, test} from 'vitest'

import {ValidationWorkerProxy, type WorkerValidationClient} from '../src/runtime/workerProxy'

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
    'fails only the validation whose RPC reply cannot be posted',
    {timeout: 15_000},
    async () => {
      // Answers a validation once its fetch has been answered, and reports what the reply was
      const workerPath = writeWorker(`
      import {parentPort} from 'node:worker_threads'
      const requests = new Map()
      parentPort.postMessage({type: 'ready'})
      parentPort.on('message', (msg) => {
        if (msg.type === 'validate') {
          requests.set(msg.requestId, msg.requestId)
          parentPort.postMessage({
            type: 'rpc',
            rpcId: msg.requestId,
            requestId: msg.requestId,
            method: 'client.fetch',
            payload: {query: msg.document._id, configs: []},
          })
        } else if (msg.type === 'rpc-response') {
          parentPort.postMessage({
            type: 'result',
            requestId: requests.get(msg.rpcId),
            ok: true,
            result: {status: 'passed', complete: true, markers: [{message: String(msg.ok)}]},
          })
        }
      })
    `)
      const unhandled: unknown[] = []
      const onUnhandled = (reason: unknown) => unhandled.push(reason)
      process.on('unhandledRejection', onUnhandled)
      const proxy = new ValidationWorkerProxy(workerPath)
      try {
        let release = () => {}
        const released = new Promise<void>((resolve) => {
          release = resolve
        })
        const client = {
          // A function cannot be structured-cloned, so posting the reply for `bad` throws
          fetch: async (query: string) => {
            if (query === 'bad') return () => 'not cloneable'
            await released
            return 'ok'
          },
        } as WorkerValidationClient

        const inFlight = proxy.validate({document: {...document, _id: 'slow'}, client})
        await expect(proxy.validate({document: {...document, _id: 'bad'}, client})).rejects.toThrow(
          /clone/i,
        )
        release()
        await expect(inFlight).resolves.toMatchObject({status: 'passed'})
        await expect(
          proxy.validate({document: {...document, _id: 'later'}, client}),
        ).resolves.toMatchObject({status: 'passed'})
        expect(unhandled).toEqual([])
      } finally {
        await proxy.close()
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
})
