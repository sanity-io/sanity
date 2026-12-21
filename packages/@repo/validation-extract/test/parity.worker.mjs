import {pathToFileURL} from 'node:url'
import {parentPort, workerData} from 'node:worker_threads'

if (!parentPort) {
  throw new Error('parity.worker.mjs must run inside node:worker_threads')
}

// Verify truly headless worker environment (no DOM globals)
if (typeof window !== 'undefined' || typeof document !== 'undefined') {
  throw new Error('Expected headless Worker without DOM globals')
}

const {bundleFile, manifestTypes} = workerData
const bundleModule = await import(pathToFileURL(bundleFile).href)
const runner = bundleModule.createHeadlessValidator(manifestTypes)

let nextRpcId = 1
const pendingRpc = new Map()

parentPort.on('message', (msg) => {
  if (msg?.type === 'rpc-response') {
    const entry = pendingRpc.get(msg.id)
    if (!entry) return
    pendingRpc.delete(msg.id)
    if (msg.error) {
      entry.reject(new Error(msg.error))
    } else {
      entry.resolve(msg.result)
    }
  } else if (msg?.type === 'validate') {
    void handleValidate(msg)
  }
})

function callHostRpc(method, payload) {
  const id = nextRpcId++
  return new Promise((resolve, reject) => {
    pendingRpc.set(id, {resolve, reject})
    parentPort.postMessage({type: 'rpc-request', id, method, payload})
  })
}

function createRpcClient(apiVersion = '2025-02-19') {
  return {
    withConfig(next) {
      return createRpcClient(next?.apiVersion ?? apiVersion)
    },
    fetch(query, params, options) {
      return callHostRpc('fetch', {
        apiVersion,
        query,
        params,
        options: {perspective: options?.perspective},
      })
    },
    request(reqOptions) {
      return callHostRpc('request', {apiVersion, url: reqOptions.url, query: reqOptions.query})
    },
    getDataUrl(operation, targetPath) {
      return `/v2025-02-19/data/${operation}/test/${targetPath ?? ''}`
    },
    observable: {
      fetch() {
        throw new Error('observable.fetch is not used by headless validation')
      },
    },
  }
}

async function handleValidate(msg) {
  try {
    const result = await runner.validate({
      document: msg.document,
      mode: msg.mode,
      getClient: ({apiVersion}) => createRpcClient(apiVersion),
      validateReferenceTypes: msg.validateReferenceTypes,
    })
    parentPort.postMessage({
      type: 'validate-result',
      id: msg.id,
      result,
      diagnostics: runner.diagnostics,
    })
  } catch (err) {
    parentPort.postMessage({
      type: 'validate-error',
      id: msg.id,
      error: err instanceof Error ? err.message : String(err),
    })
  }
}
