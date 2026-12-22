// Stands in for a Web Worker: the bundle runs in a `worker_threads` worker with no DOM and talks to
// the Content Lake with a client of its own.
import {pathToFileURL} from 'node:url'
import {parentPort, workerData} from 'node:worker_threads'

import {createClient} from '@sanity/client'

if (!parentPort) throw new Error('worker.mjs must run in node:worker_threads')
if (typeof window !== 'undefined' || typeof document !== 'undefined') {
  throw new Error('Expected a worker without DOM globals')
}

const {bundleFile, clientConfig, checkedAt} = workerData
const {createValidator, toEvaluation} = await import(pathToFileURL(bundleFile).href)
const validator = createValidator()
const client = createClient(clientConfig)

parentPort.on('message', async ({id, document}) => {
  try {
    const result = await validator.validate(document, {client})
    parentPort.postMessage({id, result, evaluation: toEvaluation(document._rev, result, checkedAt)})
  } catch (error) {
    parentPort.postMessage({id, error: error instanceof Error ? error.stack : String(error)})
  }
})

parentPort.postMessage({ready: true, modelName: validator.modelName})
