import {createClient, type SanityClient} from '@sanity/client'
import {defineField, defineType, type SanityDocument} from '@sanity/types'
import {
  createDocumentValidationStamp,
  createServerValidator,
  createValidationStampDocument,
  serveValidationWorker,
  type ValidationEvaluation,
  type ValidationStampDocument,
  type ValidationWorkerRequest,
  type ValidationWorkerResponse,
} from '@sanity/validation/_internal'
import {BehaviorSubject, firstValueFrom, Observable, of} from 'rxjs'
import {filter} from 'rxjs/operators'
import {describe, expect, it, vi} from 'vitest'

import {type ValidationStatus} from '../../validation'
import {
  createServerValidationRuntime,
  type ServerValidationWorker,
} from '../createServerValidationRuntime'
import {
  reconcileValidationStatus,
  SERVER_VALIDATION_PENDING_CODE,
} from '../reconcileValidationStatus'
import {stampToValidationStatus} from '../stampToValidationStatus'

const article = defineType({
  name: 'article',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'handle',
      type: 'string',
      validation: (rule) =>
        rule.custom(async (value, context) => {
          if (!value) return true
          const client = context.getClient({apiVersion: '2025-01-01'})
          const count = await client.fetch<number>('count(*[handle == $value])', {value})
          return count > 1 ? 'Handle is already taken' : true
        }),
    }),
  ],
})

const validator = createServerValidator({types: [article]})
const now = () => new Date('2026-12-21T00:00:00.000Z')

function createDocument(rev: string, value: Record<string, unknown>): SanityDocument {
  return {
    _createdAt: '2026-12-21T00:00:00.000Z',
    _id: 'drafts.article-1',
    _rev: rev,
    _type: 'article',
    _updatedAt: '2026-12-21T00:00:00.000Z',
    ...value,
  }
}

function validateLocally(document: SanityDocument): Promise<ValidationEvaluation> {
  return validator.validate(document, {now})
}

async function stampFor(
  document: SanityDocument,
  evaluation?: ValidationEvaluation,
): Promise<ValidationStampDocument> {
  return createValidationStampDocument(
    document._id,
    evaluation ?? (await validator.validate(document, {now})),
  )
}

describe('reconcileValidationStatus', () => {
  it('shows the worker result and keeps validating until the server stamps the revision', async () => {
    const document = createDocument('rev-1', {handle: 'taken'})
    const local = await validateLocally(document)

    const status = reconcileValidationStatus({document, local, stamp: null})

    expect(status.isValidating).toBe(true)
    expect(status.revision).toBe('rev-1')
    expect(status.validation.map(({path, code, level}) => ({path, code, level}))).toEqual([
      {path: ['title'], code: 'value.required', level: 'error'},
      {path: ['handle'], code: SERVER_VALIDATION_PENDING_CODE, level: 'info'},
      {path: [], code: SERVER_VALIDATION_PENDING_CODE, level: 'info'},
    ])
  })

  it('treats a stamp for another revision as stale', async () => {
    const previous = createDocument('rev-1', {title: 'Hello'})
    const document = createDocument('rev-2', {title: 'Hello'})
    const stamp = await stampFor(previous)

    const status = reconcileValidationStatus({
      document,
      local: await validateLocally(document),
      stamp,
    })

    expect(status.isValidating).toBe(true)
    expect(status.validation.at(-1)?.message).toBe(
      'Waiting for the server to validate this revision',
    )
  })

  it('uses the server findings once the stamp is for the revision', async () => {
    const document = createDocument('rev-1', {title: 'Hello', handle: 'taken'})
    const serverEvaluation = await validator.validate(document, {
      now,
      client: createCountingClient(2),
    })

    const status = reconcileValidationStatus({
      document,
      local: await validateLocally(document),
      stamp: await stampFor(document, serverEvaluation),
    })

    expect(status).toEqual({
      isValidating: false,
      revision: 'rev-1',
      validation: [
        {path: ['handle'], code: 'custom', level: 'error', message: 'Handle is already taken'},
      ],
    })
  })

  it('keeps validating while the stamp for the revision has pending checks', async () => {
    const document = createDocument('rev-1', {title: 'Hello', handle: 'free'})

    const status = reconcileValidationStatus({
      document,
      local: undefined,
      stamp: await stampFor(document),
    })

    expect(status.isValidating).toBe(true)
    expect(status.validation).toMatchObject([
      {path: ['handle'], code: SERVER_VALIDATION_PENDING_CODE, level: 'info'},
    ])
  })

  it('ignores a stamp for the revision while an edit is not committed to a new revision', async () => {
    const document = createDocument('rev-1', {title: 'Hello', handle: 'free'})
    const local = await validateLocally(createDocument('rev-1', {title: '', handle: 'free'}))

    const status = reconcileValidationStatus({
      document,
      local,
      stamp: await stampFor(document, await validateLocally(document)),
      hasUncommittedEdits: true,
    })

    expect(status.isValidating).toBe(true)
    expect(status.validation).toContainEqual(
      expect.objectContaining({path: ['title'], code: 'value.required', level: 'error'}),
    )
  })

  it('reports nothing for a document that does not exist', () => {
    expect(reconcileValidationStatus({document: null, local: undefined, stamp: null})).toEqual({
      isValidating: false,
      validation: [],
      revision: undefined,
    })
  })
})

describe('stampToValidationStatus', () => {
  it('gates documents the server has not validated for their revision', async () => {
    const document = createDocument('rev-2', {title: 'Hello'})
    const stamp = await stampFor(createDocument('rev-1', {title: 'Hello'}))

    expect(stampToValidationStatus(document, stamp)).toMatchObject({
      isValidating: true,
      hasError: false,
    })
    expect(stampToValidationStatus(document, null)).toMatchObject({
      isValidating: true,
      hasError: false,
    })
  })

  it('counts the errors of a current stamp', async () => {
    const document = createDocument('rev-1', {})
    const status = stampToValidationStatus(document, await stampFor(document))

    expect(status).toMatchObject({isValidating: false, hasError: true})
    expect(status.validation.filter(({level}) => level === 'error')).toHaveLength(1)
  })

  it('passes a current valid stamp', async () => {
    const document = createDocument('rev-1', {title: 'Hello'})

    expect(stampToValidationStatus(document, await stampFor(document))).toEqual({
      validation: [],
      isValidating: false,
      revision: 'rev-1',
      hasError: false,
    })
  })
})

/** Runs the worker protocol in this thread, against the same validator a worker would use. */
function createInProcessWorker(): ServerValidationWorker {
  const workerListeners: ((event: {data: ValidationWorkerRequest}) => void)[] = []
  const clientListeners: ((event: {data: ValidationWorkerResponse}) => void)[] = []
  serveValidationWorker(
    {
      addEventListener: (_type, listener) => workerListeners.push(listener),
      postMessage: (data) => clientListeners.forEach((listener) => listener({data})),
    },
    validator,
  )
  return {
    postMessage: (data) => workerListeners.forEach((listener) => listener({data})),
    addEventListener: (_type, listener) => clientListeners.push(listener),
  }
}

describe('createServerValidationRuntime', () => {
  it('reconciles the worker result with the live stamp of the document', async () => {
    const document = createDocument('rev-1', {title: 'Hello', handle: 'free'})
    const stamps = new BehaviorSubject<SanityDocument | undefined>(undefined)
    const runtime = createServerValidationRuntime({
      config: {types: ['article'], createWorker: createInProcessWorker},
      observeDocument: (id) =>
        id === 'validationStamp.drafts.article-1' ? stamps : new Observable(),
    })

    expect(runtime.handles('article')).toBe(true)
    expect(runtime.handles('other')).toBe(false)

    const status$ = runtime.observeStatus(document._id, of(document), of(document))
    const local = await firstValueFrom(
      status$.pipe(filter((status) => status.validation.some(({path}) => path[0] === 'handle'))),
    )
    expect(local.isValidating).toBe(true)

    const serverEvaluation = await validator.validate(document, {
      now,
      client: createCountingClient(1),
    })
    stamps.next({
      ...createValidationStampDocument(document._id, serverEvaluation),
      _rev: 'stamp-rev',
      _createdAt: '2026-12-21T00:00:00.000Z',
      _updatedAt: '2026-12-21T00:00:00.000Z',
    })

    await expect(
      firstValueFrom(status$.pipe(filter((status) => !status.isValidating))),
    ).resolves.toEqual({isValidating: false, revision: 'rev-1', validation: []})
  })

  it('stops trusting the stamp when the content changes under the same revision', async () => {
    const saved = createDocument('rev-1', {title: 'Hello', handle: 'free'})
    const edited = createDocument('rev-1', {title: '', handle: 'free'})
    const documents = new BehaviorSubject<SanityDocument>(saved)
    const stamps = new BehaviorSubject<SanityDocument | undefined>({
      ...(await stampFor(
        saved,
        await validator.validate(saved, {now, client: createCountingClient(1)}),
      )),
      _rev: 'stamp-rev',
      _createdAt: '2026-12-21T00:00:00.000Z',
      _updatedAt: '2026-12-21T00:00:00.000Z',
    })
    const runtime = createServerValidationRuntime({
      config: {types: ['article'], createWorker: createInProcessWorker},
      observeDocument: () => stamps,
    })
    const statuses: ValidationStatus[] = []
    const subscription = runtime
      .observeStatus(saved._id, documents, documents)
      .subscribe((status) => statuses.push(status))
    await vi.waitFor(() => expect(statuses.at(-1)).toMatchObject({isValidating: false}))

    documents.next(edited)

    await vi.waitFor(() => {
      const latest = statuses.at(-1)
      expect(latest?.isValidating).toBe(true)
      expect(latest?.validation.some(({path}) => path[0] === 'title')).toBe(true)
    })
    subscription.unsubscribe()
  })

  it('does not trust a stamp that arrives while an edit is not committed', async () => {
    const saved = createDocument('rev-1', {title: 'Hello', handle: 'free'})
    const evaluation = await validator.validate(saved, {now, client: createCountingClient(1)})
    /** What the server's stamp write looks like to the Studio: a new revision, the same content. */
    const stamped = (rev: string, content: Record<string, unknown>) =>
      createDocument(rev, {
        ...content,
        _stamp: createDocumentValidationStamp(saved._id, {...evaluation.stamp, rev}),
      })
    const stampDocument = (rev: string): SanityDocument => ({
      ...createValidationStampDocument(saved._id, {
        stamp: {...evaluation.stamp, rev},
        findings: {...evaluation.findings, rev},
      }),
      _rev: rev,
      _createdAt: '2026-12-21T00:00:00.000Z',
      _updatedAt: '2026-12-21T00:00:00.000Z',
    })
    const documents = new BehaviorSubject<SanityDocument>(
      stamped('rev-1', {title: 'Hello', handle: 'free'}),
    )
    const stamps = new BehaviorSubject<SanityDocument | undefined>(stampDocument('rev-1'))
    const runtime = createServerValidationRuntime({
      config: {types: ['article'], createWorker: createInProcessWorker},
      observeDocument: () => stamps,
    })
    const statuses: ValidationStatus[] = []
    const subscription = runtime
      .observeStatus(saved._id, documents, documents)
      .subscribe((status) => statuses.push(status))
    await vi.waitFor(() => expect(statuses.at(-1)).toMatchObject({isValidating: false}))

    // The user types, and the stamp for the content from before that arrives
    documents.next(stamped('rev-1', {title: '', handle: 'free'}))
    documents.next(stamped('rev-2', {title: '', handle: 'free'}))
    stamps.next(stampDocument('rev-2'))
    await vi.waitFor(() => {
      const latest = statuses.at(-1)
      expect(latest).toMatchObject({isValidating: true, revision: 'rev-2'})
      expect(latest?.validation.some(({path}) => path[0] === 'title')).toBe(true)
    })

    // The edit is committed as rev-3, and stamped as rev-4
    documents.next({...stamped('rev-2', {title: 'Fixed', handle: 'free'}), _rev: 'rev-3'})
    documents.next(stamped('rev-4', {title: 'Fixed', handle: 'free'}))
    stamps.next(stampDocument('rev-4'))
    await vi.waitFor(() =>
      expect(statuses.at(-1)).toEqual({isValidating: false, revision: 'rev-4', validation: []}),
    )
    subscription.unsubscribe()
  })
})

function createCountingClient(count: number): SanityClient {
  const client = createClient({projectId: 'test', dataset: 'test', apiVersion: '2025-01-01'})
  vi.spyOn(client, 'withConfig').mockReturnValue(client)
  vi.spyOn(client, 'fetch').mockResolvedValue(count as never)
  return client
}
