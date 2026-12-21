import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import {type SanityDocument} from '@sanity/types'
import {afterAll, describe, expect, test} from 'vitest'

import {ValidationWorkerProxy} from '../src/runtime/workerProxy'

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
})
