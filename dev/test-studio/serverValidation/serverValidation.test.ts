import {createClient, type SanityClient} from '@sanity/client'
import {type SanityDocument} from '@sanity/types'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {getValidationStampId} from './bundle'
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

interface Mutation {
  createOrReplace?: SanityDocument
  patch?: {id: string; ifRevisionID?: string; set?: Record<string, unknown>}
}

/**
 * A real client whose requests go to an in-memory dataset. Like the Content Lake, it applies a
 * transaction as a whole or not at all, fails with 409 when a document is not at the expected
 * revision, and gives every document it writes the ID of the transaction as its `_rev`.
 */
function createDatasetClient(documents: SanityDocument[], queryResult: unknown = 0) {
  const dataset = new Map(documents.map((document) => [document._id, document]))
  const client = createClient({projectId: 'test', dataset: 'test', apiVersion: '2025-02-19'})
  const stampWrites: SanityDocument[] = []

  vi.spyOn(client, 'withConfig').mockReturnValue(client)
  vi.spyOn(client, 'fetch').mockResolvedValue(queryResult as never)
  vi.spyOn(client, 'getDocument').mockImplementation((id: string) =>
    Promise.resolve(dataset.get(id) as never),
  )
  vi.spyOn(client, 'mutate').mockImplementation((mutations, options) => {
    const rev = options?.transactionId
    if (!rev) throw new Error('Expected the transaction to choose its ID')
    const next = new Map<string, SanityDocument>()
    for (const {createOrReplace, patch} of mutations as Mutation[]) {
      if (createOrReplace) next.set(createOrReplace._id, {...createOrReplace, _rev: rev})
      if (!patch) continue
      const current = dataset.get(patch.id)
      const statusCode = !current ? 404 : current._rev === patch.ifRevisionID ? undefined : 409
      if (!current || statusCode) {
        return Promise.reject(Object.assign(new Error('Mutation failed'), {statusCode}))
      }
      const written = {...current, ...patch.set, _rev: rev}
      next.set(written._id, written)
      stampWrites.push(written)
    }
    next.forEach((document, id) => dataset.set(id, document))
    return Promise.resolve({transactionId: rev} as never)
  })
  const action = vi.spyOn(client, 'action').mockResolvedValue({transactionId: 'tx'} as never)

  return {
    client: client as SanityClient,
    dataset,
    action,
    /** The document as each stamp write left it. */
    stampWrites,
    details: (id: string) => dataset.get(getValidationStampId(id)),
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
  it('stamps the document pending at once, then with the result of the client checks', async () => {
    const document = article()
    const {client, stampWrites} = createDatasetClient([document])

    await expect(stamp({client, document})).resolves.toMatchObject({
      outcome: 'stamped',
      stamp: {status: 'valid'},
    })
    expect(stampWrites).toMatchObject([
      {_stamp: {status: 'pending', pending: 1}},
      {_stamp: {status: 'valid', pending: 0}},
    ])
  })

  it('stamps the revision its own write creates, and leaves the content alone', async () => {
    const document = article()
    const {client, dataset, stampWrites} = createDatasetClient([document])

    await stamp({client, document})

    for (const {_rev, _stamp} of stampWrites) expect(_stamp).toMatchObject({rev: _rev})
    const {_rev, _stamp, ...content} = dataset.get(document._id)!
    const {_rev: _previousRev, ...originalContent} = document
    expect(_rev).not.toBe(document._rev)
    expect(content).toEqual(originalContent)
  })

  it('points from the stamp to the findings for the same revision', async () => {
    const document = article()
    const {client, dataset, details} = createDatasetClient([document], 1)

    await stamp({client, document})

    const stamped = dataset.get(document._id)!
    expect(stamped._stamp).toMatchObject({
      status: 'invalid',
      errors: 1,
      details: {_type: 'reference', _ref: 'validationStamp.drafts.article-1', _weak: true},
    })
    expect(details(document._id)).toMatchObject({
      rev: stamped._rev,
      findings: [{path: ['slug'], rule: 'custom', level: 'error'}],
    })
  })

  it('ignores the revisions its own writes create, so that it does not trigger itself', async () => {
    const document = article()
    const {client, dataset, stampWrites} = createDatasetClient([document])
    await stamp({client, document})

    for (const written of [...stampWrites]) {
      await expect(validateAndStamp({client, document: written})).resolves.toEqual({
        outcome: 'ignored',
      })
    }
    expect(stampWrites).toHaveLength(2)

    // An edit keeps the stamp but not its revision
    const edited = {...dataset.get(document._id)!, _rev: nextRev(), title: 'Hi'}
    dataset.set(edited._id, edited)
    await expect(stamp({client, document: edited})).resolves.toMatchObject({
      outcome: 'stamped',
      stamp: {status: 'invalid', errors: 1},
    })
  })

  it('writes nothing for a revision that is no longer the latest', async () => {
    const outdated = article()
    const latest = {...outdated, _rev: nextRev(), title: 'Hi'}
    const {client, dataset, details, stampWrites} = createDatasetClient([latest])

    await expect(stamp({client, document: outdated})).resolves.toEqual({outcome: 'superseded'})

    expect(stampWrites).toEqual([])
    expect(dataset.get(latest._id)).toEqual(latest)
    expect(details(latest._id)).toBeUndefined()
  })

  it('drops its result when the document is edited while the client checks run', async () => {
    const document = article()
    const {client, dataset, details, stampWrites} = createDatasetClient([document])

    vi.useFakeTimers()
    const result = validateAndStamp({client, document})
    await vi.waitFor(() => expect(stampWrites).toHaveLength(1))
    const edited = {...dataset.get(document._id)!, _rev: nextRev(), title: 'A newer title'}
    dataset.set(edited._id, edited)

    await expect(settle(result)).resolves.toEqual({outcome: 'superseded'})
    expect(dataset.get(document._id)).toEqual(edited)
    expect(details(document._id)).toMatchObject({status: 'pending'})
  })

  it('does not bring back a deleted document', async () => {
    const {client, dataset} = createDatasetClient([])

    await expect(stamp({client, document: article()})).resolves.toEqual({outcome: 'superseded'})
    expect(dataset.size).toBe(0)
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
    const {client, dataset, action} = createDatasetClient([document])
    await stamp({client, document})
    const {_rev: stampedRev} = dataset.get(document._id)!

    await expect(
      publishDocumentIfValid({documentId: document._id}, {client, log}),
    ).resolves.toEqual({outputs: {published: true, rev: stampedRev}})
    expect(action).toHaveBeenCalledWith({
      actionType: 'sanity.action.document.publish',
      draftId: 'drafts.article-1',
      publishedId: 'article-1',
      ifDraftRevisionId: stampedRev,
    })
  })

  it('refuses a revision the server has not validated', async () => {
    const document = article()
    const {client, dataset, action} = createDatasetClient([document])
    await stamp({client, document})
    dataset.set(document._id, {...dataset.get(document._id)!, _rev: nextRev()})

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
