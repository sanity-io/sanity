import {createClient, type SanityClient} from '@sanity/client'
import {type SanityDocument} from '@sanity/types'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {
  getValidationStampId,
  isValidationStampDocument,
  type ValidationStampDocument,
} from './bundle'
import {publishDocumentIfValid, publishReleaseIfValid} from './functions/publish-when-valid'
import {handleValidateRequest} from './functions/validate-http'
import {SERVER_VALIDATED_TYPE_NAMES, SLOW_CHECK_MS} from './schemaTypes'
import {validateAndStamp} from './stampDocument'

let revision = 0
const nextRev = () => `rev-${++revision}`

function article(value: Partial<SanityDocument> = {}): SanityDocument {
  return {
    _id: 'drafts.article-1',
    _rev: nextRev(),
    _type: 'serverValidatedArticle',
    _createdAt: '2026-12-21T00:00:00.000Z',
    _updatedAt: '2026-12-21T00:00:00.000Z',
    title: 'Hello world',
    slug: 'hello-world',
    ...value,
  }
}

function readPatch(mutations: unknown) {
  const patch =
    typeof mutations === 'object' && mutations !== null && 'patch' in mutations
      ? mutations.patch
      : undefined
  if (typeof patch !== 'object' || patch === null || !('id' in patch)) {
    throw new Error('Expected a single patch')
  }
  return {
    id: String(patch.id),
    ifRevisionID: 'ifRevisionID' in patch ? String(patch.ifRevisionID) : undefined,
    set: 'set' in patch && typeof patch.set === 'object' ? patch.set : undefined,
  }
}

/**
 * A real client whose requests go to an in-memory dataset: documents by id, conditional patches
 * that fail with 409 on a revision mismatch, and a fixed answer for queries.
 */
function createDatasetClient(documents: SanityDocument[], queryResult: unknown = 0) {
  const dataset = new Map(documents.map((document) => [document._id, document]))
  const client = createClient({projectId: 'test', dataset: 'test', apiVersion: '2025-02-19'})
  const stampWrites: ValidationStampDocument[] = []

  vi.spyOn(client, 'withConfig').mockReturnValue(client)
  vi.spyOn(client, 'fetch').mockResolvedValue(queryResult as never)
  vi.spyOn(client, 'getDocument').mockImplementation((id: string) =>
    Promise.resolve(dataset.get(id) as never),
  )
  vi.spyOn(client, 'createOrReplace').mockImplementation((document: {_id: string}) => {
    const written = {...document, _rev: nextRev()} as SanityDocument
    dataset.set(written._id, written)
    if (isValidationStampDocument(written)) stampWrites.push(written)
    return Promise.resolve(written as never)
  })
  vi.spyOn(client, 'mutate').mockImplementation((mutations) => {
    const patch = readPatch(mutations)
    const current = dataset.get(patch.id)
    if (!current || (patch.ifRevisionID && current._rev !== patch.ifRevisionID)) {
      return Promise.reject(Object.assign(new Error('Conflict'), {statusCode: 409}))
    }
    const written = {...current, ...patch.set, _rev: nextRev()}
    dataset.set(written._id, written)
    if (isValidationStampDocument(written)) stampWrites.push(written)
    return Promise.resolve(written as never)
  })
  const action = vi.spyOn(client, 'action').mockResolvedValue({transactionId: 'tx'} as never)

  return {
    client: client as SanityClient,
    dataset,
    action,
    stampWrites,
    stamp: (id: string) => dataset.get(getValidationStampId(id)),
  }
}

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

/** Runs the slow check's timer until the promise settles. */
async function settle<T>(promise: Promise<T>): Promise<T> {
  const state = {settled: false}
  const done = () => {
    state.settled = true
  }
  promise.then(done, done)
  while (!state.settled) await vi.advanceTimersByTimeAsync(SLOW_CHECK_MS)
  return promise
}

function stamp(options: Parameters<typeof validateAndStamp>[0]) {
  vi.useFakeTimers()
  return settle(validateAndStamp(options))
}

describe('validateAndStamp', () => {
  it('stamps the revision pending at once, then with the result of the client checks', async () => {
    const document = article()
    const {client, stampWrites, stamp: stampOf} = createDatasetClient([document])

    await expect(stamp({client, document})).resolves.toMatchObject({
      outcome: 'stamped',
      stamp: {rev: document._rev, status: 'valid'},
    })
    expect(stampWrites.map(({rev, status, pending}) => ({rev, status, pending}))).toEqual([
      {rev: document._rev, status: 'pending', pending: 1},
      {rev: document._rev, status: 'valid', pending: 0},
    ])
    expect(stampOf(document._id)).toMatchObject({
      rev: document._rev,
      findings: [],
      pendingChecks: [],
    })
  })

  it('records the findings of a failing client check at its path', async () => {
    const document = article()
    const {client, stamp: stampOf} = createDatasetClient([document], 1)

    await stamp({client, document})

    expect(stampOf(document._id)).toMatchObject({
      status: 'invalid',
      errors: 1,
      findings: [{path: ['slug'], rule: 'custom', level: 'error'}],
    })
  })

  it('stamps the latest revision instead of an outdated one', async () => {
    const outdated = article()
    const latest = {...outdated, _rev: nextRev(), title: 'Hi'}
    const {client, stampWrites} = createDatasetClient([latest])

    await stamp({client, document: outdated})

    expect(stampWrites.every(({rev}) => rev === latest._rev)).toBe(true)
    expect(stampWrites.at(-1)).toMatchObject({status: 'invalid', errors: 1})
  })

  it('drops its result when a newer revision stamps first', async () => {
    const document = article()
    const {client, dataset, stampWrites} = createDatasetClient([document])
    const newer = {...document, _rev: nextRev()}

    vi.useFakeTimers()
    const result = validateAndStamp({client, document})
    await vi.waitFor(() => expect(stampWrites).toHaveLength(1))
    dataset.set(newer._id, newer)
    dataset.set(getValidationStampId(newer._id), {
      ...stampWrites[0],
      rev: newer._rev,
      _rev: nextRev(),
      _createdAt: '2026-12-21T00:00:00.000Z',
      _updatedAt: '2026-12-21T00:00:00.000Z',
    })
    await expect(settle(result)).resolves.toEqual({outcome: 'superseded'})
    expect(stampWrites).toHaveLength(1)
  })

  it('stamps again when an older revision overwrote the stamp of a newer one', async () => {
    const older = article()
    const newer = {...older, _rev: nextRev(), title: 'A newer title'}
    const {client, dataset, stampWrites} = createDatasetClient([older])
    const read = dataset.get.bind(dataset)
    const state = {switched: false}
    dataset.get = (id: string) => {
      if (!state.switched && id === older._id && stampWrites.length === 1) {
        state.switched = true
        dataset.set(newer._id, newer)
      }
      return read(id)
    }

    await expect(stamp({client, document: older})).resolves.toMatchObject({
      outcome: 'stamped',
      stamp: {rev: newer._rev, status: 'valid'},
    })
    expect(stampWrites.at(-1)).toMatchObject({rev: newer._rev, status: 'valid'})
  })

  it('ignores documents it does not validate', async () => {
    const {client, stampWrites} = createDatasetClient([])

    await expect(
      validateAndStamp({client, document: article({_type: 'sanity.validationStamp'})}),
    ).resolves.toEqual({outcome: 'ignored'})
    await expect(validateAndStamp({client, document: article({_type: 'other'})})).resolves.toEqual({
      outcome: 'ignored',
    })
    expect(stampWrites).toEqual([])
  })
})

describe('publishDocumentIfValid', () => {
  const log = () => {}

  it('publishes the exact revision the server stamped valid', async () => {
    const document = article()
    const {client, action} = createDatasetClient([document])
    await stamp({client, document})

    await expect(
      publishDocumentIfValid({documentId: document._id}, {client, log}),
    ).resolves.toEqual({outputs: {published: true, rev: document._rev}})
    expect(action).toHaveBeenCalledWith({
      actionType: 'sanity.action.document.publish',
      draftId: 'drafts.article-1',
      publishedId: 'article-1',
      ifDraftRevisionId: document._rev,
    })
  })

  it('refuses a revision the server has not validated', async () => {
    const document = article()
    const {client, dataset, action} = createDatasetClient([document])
    await stamp({client, document})
    dataset.set(document._id, {...document, _rev: nextRev()})

    await expect(
      publishDocumentIfValid({documentId: document._id}, {client, log}),
    ).resolves.toMatchObject({outputs: {published: false}})
    expect(action).not.toHaveBeenCalled()
  })

  it('refuses a release with a document that is not valid', async () => {
    const valid = {
      _rev: 'a',
      _stamp: {
        rev: 'a',
        status: 'valid',
        errors: 0,
        warnings: 0,
        pending: 0,
        skipped: 0,
        checkedAt: '',
      },
    }
    const pending = {_rev: 'b', _stamp: {...valid._stamp, rev: 'b', status: 'pending', pending: 1}}
    const {client} = createDatasetClient([], [valid, pending])
    const publish = vi.spyOn(client.releases, 'publish')

    await expect(publishReleaseIfValid({releaseId: 'r1'}, {client, log})).resolves.toMatchObject({
      outputs: {published: false, summary: {states: {valid: 1, pending: 1}}},
    })
    expect(publish).not.toHaveBeenCalled()
  })

  it('only asks about the types that get stamps', async () => {
    const {client} = createDatasetClient([], [])
    const fetch = vi.mocked(client.fetch)
    vi.spyOn(client.releases, 'publish').mockResolvedValue({transactionId: 'tx'} as never)

    await publishReleaseIfValid({releaseId: 'r1'}, {client, log})

    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('_type in $types'), {
      releaseId: 'r1',
      types: SERVER_VALIDATED_TYPE_NAMES,
    })
  })
})

describe('handleValidateRequest', () => {
  it('validates a document on demand', async () => {
    const {client} = createDatasetClient([])
    vi.useFakeTimers()
    const response = await settle(
      handleValidateRequest(
        new Request('http://localhost/validate', {
          method: 'POST',
          body: JSON.stringify({document: article({title: ''})}),
        }),
        {client},
      ),
    )

    await expect(response.json()).resolves.toMatchObject({
      stamp: {status: 'invalid', errors: 1, pending: 0},
      findings: {findings: [{path: ['title'], rule: 'value.required'}]},
    })
  })

  it('withholds findings for another revision', async () => {
    const {client} = createDatasetClient([], {
      _id: 'drafts.article-1',
      _rev: 'rev-new',
      _stamp: {rev: 'rev-old', status: 'invalid'},
      _findings: {rev: 'rev-old', findings: [], pending: []},
    })

    const response = await handleValidateRequest(
      new Request('http://localhost/validate?documentId=drafts.article-1'),
      {client},
    )

    await expect(response.json()).resolves.toEqual({
      documentId: 'drafts.article-1',
      rev: 'rev-new',
      state: 'stale',
      findings: null,
    })
  })
})
