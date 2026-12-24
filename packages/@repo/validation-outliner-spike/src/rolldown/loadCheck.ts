import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {Worker} from 'node:worker_threads'

const LOAD_TIMEOUT_MS = 30_000

// Runs as CommonJS, reports how the import ended, and leaves it to the parent to stop the thread,
// because a schema may keep timers or connections open.
const LOADER = `
  const {parentPort, workerData} = require('node:worker_threads')
  import(workerData).then(
    () => parentPort.postMessage({outlinerLoadCheck: null}),
    (error) => parentPort.postMessage({
      outlinerLoadCheck: {name: error?.name ?? 'Error', message: String(error?.message ?? error), code: error?.code},
    }),
  )
`

interface LoadError {
  name: string
  message: string
  code?: string
}

function importInWorker(file: string): Promise<LoadError | null> {
  const worker = new Worker(LOADER, {
    eval: true,
    execArgv: [],
    stderr: true,
    stdout: true,
    workerData: pathToFileURL(file).href,
  })
  const result = new Promise<LoadError | null>((resolve, reject) => {
    const timer = setTimeout(
      () => resolve({name: 'Error', message: `Loading took longer than ${LOAD_TIMEOUT_MS} ms`}),
      LOAD_TIMEOUT_MS,
    )
    worker.on('message', (message: {outlinerLoadCheck?: LoadError | null}) => {
      // The validation worker also posts messages of its own while it loads
      if (message.outlinerLoadCheck === undefined) return
      clearTimeout(timer)
      resolve(message.outlinerLoadCheck)
    })
    worker.on('error', (error: Error) => {
      clearTimeout(timer)
      resolve({name: error.name, message: error.message})
    })
    worker.on('exit', (code) => {
      clearTimeout(timer)
      reject(new Error(`The bundle stopped the process with code ${code} while loading`))
    })
  })
  return result.finally(() => worker.terminate())
}

/**
 * Loads a bundle in a thread without browser globals. Static analysis reports most problems with
 * their source location, but which code runs on load cannot always be told from the source.
 */
export async function assertLoadsOutsideBrowser(
  label: string,
  entryFileName: string,
  files: Array<{fileName: string; code: string}>,
  outDir?: string,
): Promise<void> {
  const dir = outDir ?? fs.mkdtempSync(path.join(os.tmpdir(), 'sanity-outliner-load-'))
  try {
    if (!outDir) {
      for (const {fileName, code} of files) {
        const file = path.join(dir, fileName)
        fs.mkdirSync(path.dirname(file), {recursive: true})
        fs.writeFileSync(file, code, 'utf8')
      }
    }
    const error = await importInWorker(path.join(dir, entryFileName))
    // Packages that are left out of the bundle may not be installed here. The purity audit reports
    // the ones that do not belong in it.
    if (!error || error.code === 'ERR_MODULE_NOT_FOUND') return
    throw new Error(
      `The ${label} does not load outside a browser: ${error.name}: ${error.message}. Code that runs when a schema or helper module loads must not need browser globals.`,
    )
  } finally {
    if (!outDir) fs.rmSync(dir, {recursive: true, force: true})
  }
}
