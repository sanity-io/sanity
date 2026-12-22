import {createClient, type SanityClient} from '@sanity/client'
import {type SanityDocument} from '@sanity/types'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {
  type StampResult,
  validateAndStamp,
} from '../../../packages/@sanity/validation/src/serverValidation/validateAndStamp'
import {getValidationStampId, SERVER_VALIDATED_TYPE_NAMES, validator} from './bundle'
import {publishDocumentIfValid, publishReleaseIfValid} from './functions/publish-when-valid'
import {handleValidateRequest} from './functions/validate-http'
import {SLOW_CHECK_MS} from './schema/slowCheck'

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

/**
 * Stamps the document like the deployed Function: every write is an event that calls it again with
 * the document it wrote, until a call has nothing to do.
 */
async function stamp(
  {client, dataset}: Pick<ReturnType<typeof createDatasetClient>, 'client' | 'dataset'>,
  document: SanityDocument,
) {
  vi.useFakeTimers()
  const outcomes: string[] = []
  let event: SanityDocument | undefined = document
  while (event) {
    if (outcomes.length > 10) throw new Error('Stamping does not end')
    const result: StampResult = await settle(validateAndStamp({validator, client, document: event}))
    outcomes.push(result.outcome)
    event = result.outcome === 'stamped' ? dataset.get(document._id) : undefined
  }
  return outcomes
}

describe('validateAndStamp', () => {
  it('stamps an edit pending at once, then with the result of the client checks, and stops', async () => {
    const document = article()
    const studio = createDatasetClient([document])

    await expect(stamp(studio, document)).resolves.toEqual(['stamped', 'stamped', 'ignored'])
    expect(studio.stampWrites).toMatchObject([
      {_stamp: {status: 'pending', pending: 1}},
      {_stamp: {status: 'valid', pending: 0}},
    ])
  })

  it('stamps the revision its own write creates, and leaves the content alone', async () => {
    const document = article()
    const studio = createDatasetClient([document])

    await stamp(studio, document)

    for (const {_rev, _stamp} of studio.stampWrites) expect(_stamp).toMatchObject({rev: _rev})
    const {_rev, _stamp, ...content} = studio.dataset.get(document._id)!
    const {_rev: previousRev, ...originalContent} = document
    expect(_rev).not.toBe(previousRev)
    expect(content).toEqual(originalContent)
  })

  it('points from the stamp to the findings for the same revision', async () => {
    const document = article()
    const studio = createDatasetClient([document], 1)

    await stamp(studio, document)

    const stamped = studio.dataset.get(document._id)!
    expect(stamped._stamp).toMatchObject({
      status: 'invalid',
      errors: 1,
      details: {_type: 'reference', _ref: 'validationStamp.drafts.article-1', _weak: true},
    })
    expect(studio.details(document._id)).toMatchObject({
      rev: stamped._rev,
      findings: [{path: ['slug'], rule: 'custom', level: 'error'}],
    })
  })

  it('stamps again after an edit, which keeps the stamp but not its revision', async () => {
    const document = article()
    const studio = createDatasetClient([document])
    await stamp(studio, document)
    const edited = {...studio.dataset.get(document._id)!, _rev: nextRev(), title: 'Hi'}
    studio.dataset.set(edited._id, edited)

    await stamp(studio, edited)

    expect(studio.dataset.get(document._id)?._stamp).toMatchObject({status: 'invalid', errors: 1})
  })

  it('finishes a pending stamp on a retry when the client checks fail to run', async () => {
    const document = article()
    const {client, dataset} = createDatasetClient([document])
    vi.useFakeTimers()
    await settle(validateAndStamp({validator, client, document}))
    const pending = dataset.get(document._id)!
    expect(pending._stamp).toMatchObject({status: 'pending'})

    vi.mocked(client.mutate).mockRejectedValueOnce(new Error('The Function was interrupted'))
    await expect(settle(validateAndStamp({validator, client, document: pending}))).rejects.toThrow(
      'interrupted',
    )
    expect(dataset.get(document._id)).toEqual(pending)

    await settle(validateAndStamp({validator, client, document: pending}))
    expect(dataset.get(document._id)?._stamp).toMatchObject({status: 'valid', pending: 0})
  })

  it('fails instead of dropping the stamp when another transaction is in the way', async () => {
    const document = article()
    const studio = createDatasetClient([document])
    vi.mocked(studio.client.mutate).mockRejectedValueOnce(
      Object.assign(new Error('Transaction conflict'), {
        statusCode: 409,
        details: {type: 'transactionConflictError'},
      }),
    )

    await expect(validateAndStamp({validator, client: studio.client, document})).rejects.toThrow(
      'conflict',
    )

    await expect(stamp(studio, document)).resolves.toEqual(['stamped', 'stamped', 'ignored'])
  })

  it('writes nothing for a revision that is no longer the latest', async () => {
    const outdated = article()
    const latest = {...outdated, _rev: nextRev(), title: 'Hi'}
    const studio = createDatasetClient([latest])

    await expect(stamp(studio, outdated)).resolves.toEqual(['superseded'])

    expect(studio.stampWrites).toEqual([])
    expect(studio.dataset.get(latest._id)).toEqual(latest)
    expect(studio.details(latest._id)).toBeUndefined()
  })

  it('drops its result when the document is edited while the client checks run', async () => {
    const document = article()
    const {client, dataset, details} = createDatasetClient([document])
    vi.useFakeTimers()
    await settle(validateAndStamp({validator, client, document}))
    const pending = dataset.get(document._id)!

    const result = validateAndStamp({validator, client, document: pending})
    const edited = {...pending, _rev: nextRev(), title: 'A newer title'}
    dataset.set(edited._id, edited)

    await expect(settle(result)).resolves.toEqual({outcome: 'superseded'})
    expect(dataset.get(document._id)).toEqual(edited)
    expect(details(document._id)).toMatchObject({status: 'pending'})
  })

  it('does not bring back a deleted document', async () => {
    const studio = createDatasetClient([])

    await expect(stamp(studio, article())).resolves.toEqual(['superseded'])
    expect(studio.dataset.size).toBe(0)
  })

  it('ignores documents it does not validate', async () => {
    const studio = createDatasetClient([])

    await expect(stamp(studio, article({_type: 'sanity.validationStamp'}))).resolves.toEqual([
      'ignored',
    ])
    await expect(stamp(studio, article({_type: 'other'}))).resolves.toEqual(['ignored'])
    expect(studio.stampWrites).toEqual([])
  })
})

describe('rules outlined from the Studio schema', () => {
  it('runs `options.isUnique` on the server', async () => {
    const shortUrl = {_type: 'slug', current: 'hello'}
    const document = article({slug: undefined, shortUrl})
    const studio = createDatasetClient([document], 1)

    await stamp(studio, document)

    expect(studio.details(document._id)).toMatchObject({
      findings: expect.arrayContaining([expect.objectContaining({path: ['shortUrl']})]),
    })
  })

  it.each([
    {duplicates: 0, status: 'valid', errors: 0},
    {duplicates: 1, status: 'invalid', errors: 1},
  ])('stamps a species $status with $duplicates duplicates', async ({duplicates, ...expected}) => {
    const document = article({
      _id: 'versions.r1.species-1',
      _type: 'species',
      name: 'Lion',
      genus: 'Panthera',
      species: 'leo',
    })
    const studio = createDatasetClient([document], duplicates)

    await stamp(studio, document)

    expect(studio.stampWrites).toMatchObject([
      {_stamp: {status: 'pending', pending: 1}},
      {_stamp: {pending: 0, ...expected}},
    ])
    expect(studio.client.fetch).toHaveBeenCalledWith(
      expect.stringContaining('_type == "species"'),
      {value: 'Lion', publishedId: 'species-1'},
      expect.anything(),
    )
  })
})

describe('publishDocumentIfValid', () => {
  const log = () => {}

  it('publishes the exact revision the server stamped valid', async () => {
    const document = article()
    const {client, dataset, action} = createDatasetClient([document])
    await stamp({client, dataset}, document)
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
    await stamp({client, dataset}, document)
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

  it('asks about every version of the types that get stamps', async () => {
    const {client} = createDatasetClient([], [])
    const fetch = vi.mocked(client.fetch)
    vi.spyOn(client.releases, 'publish').mockResolvedValue({transactionId: 'tx'} as never)

    await publishReleaseIfValid({releaseId: 'r1'}, {client, log})

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('_type in $types'),
      {releaseId: 'r1', types: SERVER_VALIDATED_TYPE_NAMES},
      {perspective: 'raw'},
    )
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
          body: JSON.stringify({documents: [{value: article({title: ''})}]}),
        }),
        {client},
      ),
    )

    await expect(response.json()).resolves.toMatchObject({
      results: [
        {
          documentId: null,
          status: 'invalid',
          checks: expect.arrayContaining([
            expect.objectContaining({
              status: 'invalid',
              stamp: expect.objectContaining({
                findings: [expect.objectContaining({path: ['title'], code: 'value.required'})],
              }),
            }),
            expect.objectContaining({
              status: 'valid',
              check: expect.objectContaining({name: 'serverValidatedArticle.slug#1'}),
            }),
          ]),
        },
      ],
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
