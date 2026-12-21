import {execFile} from 'node:child_process'
import {mkdtemp, rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {Worker} from 'node:worker_threads'

import {type SanityDocument} from '@sanity/types'
import {
  type DocumentValidationMarker,
  type DocumentValidationResult,
  validateDocument,
} from '@sanity/validation'
import {createSchema} from 'sanity'
import {afterAll, beforeAll, describe, expect, test} from 'vitest'

import {colorType} from '../fixtures/colorPlugin'
import {schemaTypes} from '../fixtures/sanity.config'
import {buildValidationBundle} from '../src/build'
import {toEvaluation, type ValidationEvaluation} from '../src/headless'
import {articleCases, dataset} from './documents'
import {type FakeContentLake, startFakeContentLake} from './fakeContentLake'

const here = path.dirname(fileURLToPath(import.meta.url))
const schemaFile = path.join(here, '../fixtures/sanity.schema.ts')
const CHECKED_AT = '2026-12-21T12:00:00.000Z'

interface RunResult {
  result: DocumentValidationResult
  evaluation: ValidationEvaluation
}

function sortMarkers(markers: readonly DocumentValidationMarker[]): DocumentValidationMarker[] {
  return markers.toSorted((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)))
}

/** The same documents through the bundle in a separate `node` process */
function runInNode(bundleFile: string, lake: FakeContentLake, documents: SanityDocument[]) {
  return new Promise<RunResult[]>((resolve, reject) => {
    const child = execFile(
      process.execPath,
      [path.join(here, 'node.mjs')],
      {maxBuffer: 16 * 1024 * 1024},
      (error, stdout, stderr) => {
        if (error) reject(new Error(`${error.message}\n${stderr}`))
        else resolve(JSON.parse(stdout) as RunResult[])
      },
    )
    child.stdin?.end(
      JSON.stringify({
        bundleFile,
        clientConfig: lake.clientConfig,
        checkedAt: CHECKED_AT,
        documents,
      }),
    )
  })
}

/** The same documents through the bundle in a worker thread, standing in for a Web Worker */
async function runInWorker(bundleFile: string, lake: FakeContentLake, documents: SanityDocument[]) {
  const worker = new Worker(path.join(here, 'worker.mjs'), {
    workerData: {bundleFile, clientConfig: lake.clientConfig, checkedAt: CHECKED_AT},
  })
  try {
    const pending = new Map<
      number,
      {resolve: (value: RunResult) => void; reject: (error: Error) => void}
    >()
    const ready = new Promise<void>((resolve, reject) => {
      worker.once('error', reject)
      worker.on(
        'message',
        (message: {ready?: true; id?: number; error?: string} & Partial<RunResult>) => {
          if (message.ready) return resolve()
          const entry = pending.get(message.id!)
          if (!entry) return
          pending.delete(message.id!)
          if (message.error) entry.reject(new Error(message.error))
          else entry.resolve({result: message.result!, evaluation: message.evaluation!})
        },
      )
    })
    await ready
    return await Promise.all(
      documents.map(
        (document, id) =>
          new Promise<RunResult>((resolve, reject) => {
            pending.set(id, {resolve, reject})
            worker.postMessage({id, document})
          }),
      ),
    )
  } finally {
    await worker.terminate()
  }
}

describe('validation parity: Studio schema, Node bundle and worker bundle', () => {
  let lake: FakeContentLake
  let outDir: string
  let cases: ReturnType<typeof articleCases>
  let studio: RunResult[]
  let node: RunResult[]
  let worker: RunResult[]

  beforeAll(async () => {
    lake = await startFakeContentLake(dataset)
    outDir = await mkdtemp(path.join(os.tmpdir(), 'split-schema-spike-'))
    cases = articleCases(lake.url)
    const documents = cases.map((entry) => entry.document)

    // The Studio compiles the config's schema, which has the forms and the plugin's own `color` type
    const studioSchema = createSchema({name: 'editorial', types: [...schemaTypes, colorType]})
    studio = []
    for (const document of documents) {
      // oxlint-disable-next-line no-await-in-loop -- the order of requests to the lake is kept simple
      const result = await validateDocument({document, schema: studioSchema, client: lake.client})
      studio.push({result, evaluation: toEvaluation(document._rev, result, CHECKED_AT)})
    }

    const bundle = await buildValidationBundle({schemaFile, outDir})
    expect(bundle.purity.clean).toBe(true)
    node = await runInNode(bundle.file!, lake, documents)
    worker = await runInWorker(bundle.file!, lake, documents)
  }, 120_000)

  afterAll(async () => {
    await lake?.close()
    if (outDir) await rm(outDir, {recursive: true, force: true})
  })

  test('every case produces the markers it is meant to', () => {
    for (const [index, entry] of cases.entries()) {
      const {result, evaluation} = studio[index]!
      const codes = new Set(result.markers.map((marker) => marker.code))
      for (const code of entry.expectCodes) {
        expect(codes, `${entry.name}: ${code}`).toContain(code)
      }
      if (entry.expectCodes.length === 0) expect(result.markers, entry.name).toEqual([])
      expect(evaluation.stamp.status, entry.name).toBe(entry.expectStatus)
    }
  })

  test('the Node bundle matches the Studio, marker for marker', () => {
    for (const [index, entry] of cases.entries()) {
      expect(sortMarkers(node[index]!.result.markers), entry.name).toEqual(
        sortMarkers(studio[index]!.result.markers),
      )
      expect(node[index]!.result.complete, entry.name).toBe(studio[index]!.result.complete)
    }
  })

  test('the worker bundle matches the Studio, marker for marker', () => {
    for (const [index, entry] of cases.entries()) {
      expect(sortMarkers(worker[index]!.result.markers), entry.name).toEqual(
        sortMarkers(studio[index]!.result.markers),
      )
      expect(worker[index]!.result.complete, entry.name).toBe(studio[index]!.result.complete)
    }
  })

  test('Tier 1 stamps and Tier 2 findings match', () => {
    for (const [index, entry] of cases.entries()) {
      const expected = studio[index]!.evaluation
      for (const actual of [node[index]!.evaluation, worker[index]!.evaluation]) {
        expect(actual.stamp, entry.name).toEqual(expected.stamp)
        expect(
          actual.findings.findings.toSorted((a, b) =>
            JSON.stringify(a).localeCompare(JSON.stringify(b)),
          ),
          entry.name,
        ).toEqual(
          expected.findings.findings.toSorted((a, b) =>
            JSON.stringify(a).localeCompare(JSON.stringify(b)),
          ),
        )
        expect(actual.findings.pending, entry.name).toEqual(expected.findings.pending)
      }
    }
  })

  test('the async checks reached the lake and the external service', () => {
    expect(lake.requests.query).toBeGreaterThan(0)
    expect(lake.requests.doc).toBeGreaterThan(0)
    expect(lake.requests.moderation).toBeGreaterThan(0)
  })

  test('a failed external check leaves the stamp pending at its path', () => {
    const index = cases.findIndex((entry) => entry.document._id === 'drafts.article-unreachable')
    for (const run of [studio, node, worker]) {
      expect(run[index]!.result.complete).toBe(false)
      expect(run[index]!.evaluation.stamp).toMatchObject({status: 'pending', pending: 1, errors: 0})
      expect(run[index]!.evaluation.findings.pending).toEqual([{path: ['sourceUrl']}])
    }
  })
})
