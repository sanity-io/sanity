import {createClient, type SanityClient} from '@sanity/client'
import {defineField, defineType, type SanityDocument} from '@sanity/types'
import {describe, expect, it, vi} from 'vitest'

import {
  createDocumentValidationStamp,
  createServerValidator,
  createValidationStampDocument,
  evaluatePublishGuard,
  getDocumentValidationStamp,
  getServerValidationState,
  getValidationStampId,
  NOT_SERVER_EVALUABLE_RULE,
  serveValidationWorker,
  summarizeValidationStamps,
  type ValidationStamp,
  type ValidationWorkerRequest,
  type ValidationWorkerResponse,
} from '../src/_internal'

const now = () => new Date('2026-12-21T00:00:00.000Z')

const article = defineType({
  name: 'article',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', validation: (rule) => rule.required().max(20)}),
    defineField({
      name: 'handle',
      type: 'string',
      validation: (rule) =>
        rule.custom(async (value, context) => {
          const client = context.getClient({apiVersion: '2025-01-01'})
          const count = await client.fetch<number>('count(*[handle == $value])', {value})
          return count > 1 ? 'Handle is already taken' : true
        }),
    }),
    defineField({name: 'featured', type: 'boolean'}),
    defineField({
      name: 'summary',
      type: 'string',
      validation: (rule) =>
        rule.custom((value, context) =>
          context.parent && (context.parent as {featured?: boolean}).featured && !value
            ? 'Featured articles need a summary'
            : true,
        ),
    }),
    defineField({
      name: 'ownerNote',
      type: 'string',
      validation: (rule) =>
        rule.custom((value, context) =>
          value === undefined ||
          context.currentUser?.roles.some((role) => role.name === 'administrator')
            ? true
            : 'Only administrators can leave this',
        ),
    }),
  ],
})

function createDocument(value: Record<string, unknown>): SanityDocument {
  return {
    _createdAt: '2026-12-21T00:00:00.000Z',
    _id: 'drafts.article-1',
    _rev: 'rev-1',
    _type: 'article',
    _updatedAt: '2026-12-21T00:00:00.000Z',
    ...value,
  } as SanityDocument
}

function createCountingClient(count: number): SanityClient {
  const client = createClient({projectId: 'test', dataset: 'test', apiVersion: '2025-01-01'})
  vi.spyOn(client, 'withConfig').mockReturnValue(client)
  vi.spyOn(client, 'fetch').mockResolvedValue(count as never)
  return client
}

describe('createServerValidator', () => {
  const validator = createServerValidator({types: [article]})

  it('leaves checks that need a client pending when there is none', async () => {
    const {stamp, findings} = await validator.validate(createDocument({title: 'Hello'}), {now})

    expect(stamp).toEqual({
      rev: 'rev-1',
      status: 'pending',
      errors: 0,
      warnings: 0,
      pending: 1,
      skipped: 0,
      checkedAt: '2026-12-21T00:00:00.000Z',
    })
    expect(findings.pending).toEqual([{path: ['handle']}])
  })

  it('runs the checks that need a client when it has one', async () => {
    const valid = await validator.validate(createDocument({title: 'Hello', handle: 'a'}), {
      client: createCountingClient(1),
      now,
    })
    expect(valid.stamp.status).toBe('valid')
    expect(valid.findings).toEqual({rev: 'rev-1', findings: [], pending: []})

    const taken = await validator.validate(createDocument({title: 'Hello', handle: 'a'}), {
      client: createCountingClient(2),
      now,
    })
    expect(taken.stamp).toMatchObject({status: 'invalid', errors: 1, pending: 0})
    expect(taken.findings.findings).toEqual([
      {path: ['handle'], rule: 'custom', level: 'error', message: 'Handle is already taken'},
    ])
  })

  it('reports declarative and cross-field errors while async checks are pending', async () => {
    const {stamp, findings} = await validator.validate(
      createDocument({title: 'A title that is far too long', featured: true}),
      {now},
    )

    expect(stamp).toMatchObject({status: 'invalid', errors: 2, pending: 1})
    expect(findings.findings.map(({path, rule}) => ({path, rule}))).toEqual([
      {path: ['title'], rule: 'string.maximum-length'},
      {path: ['summary'], rule: 'custom'},
    ])
  })

  it('records a check that reads currentUser as not server-evaluable instead of running it', async () => {
    const {stamp, findings} = await validator.validate(
      createDocument({title: 'Hello', ownerNote: 'note'}),
      {client: createCountingClient(1), now},
    )

    expect(stamp).toMatchObject({status: 'valid', errors: 0, skipped: 1})
    expect(findings.findings).toEqual([
      {
        path: ['ownerNote'],
        rule: NOT_SERVER_EVALUABLE_RULE,
        level: 'info',
        message: expect.any(String),
      },
    ])
  })
})

describe('a hidden callback that reads currentUser', () => {
  const note = defineType({
    name: 'note',
    type: 'document',
    fields: [
      defineField({
        name: 'adminNote',
        type: 'string',
        hidden: ({currentUser}) =>
          !currentUser?.roles.some((role) => role.name === 'administrator'),
        validation: (rule) => rule.required(),
      }),
    ],
  })

  it('records that it could not tell and validates the field instead of failing the run', async () => {
    const {stamp, findings} = await createServerValidator({types: [note]}).validate(
      {...createDocument({}), _type: 'note'},
      {now},
    )

    expect(stamp.skipped).toBe(1)
    expect(findings.findings).toContainEqual({
      path: ['adminNote'],
      rule: NOT_SERVER_EVALUABLE_RULE,
      level: 'info',
      message: expect.any(String),
    })
  })

  it('does not block on a rule that only applies while the field is visible', async () => {
    const types = [
      defineType({
        name: 'note',
        type: 'document',
        fields: [
          defineField({
            name: 'adminNote',
            type: 'string',
            hidden: ({currentUser}) =>
              !currentUser?.roles.some((role) => role.name === 'administrator'),
            validation: (rule) =>
              rule.custom((value, {hidden}) => (hidden || value ? true : 'Write a note')),
          }),
        ],
      }),
    ]
    const {stamp} = await createServerValidator({types}).validate(
      {...createDocument({}), _type: 'note'},
      {now},
    )

    expect(stamp).toMatchObject({status: 'valid', errors: 0, skipped: 1})
  })
})

describe('validation stamps', () => {
  const stamp = (rev: string, status: ValidationStamp['status']): ValidationStamp => ({
    rev,
    status,
    errors: status === 'invalid' ? 1 : 0,
    warnings: 0,
    pending: status === 'pending' ? 1 : 0,
    skipped: 0,
    checkedAt: '2026-12-21T00:00:00.000Z',
  })

  it('derives the state from the document revision and its stamp', () => {
    expect(getServerValidationState('rev-1', null)).toBe('unverified')
    expect(getServerValidationState('rev-2', stamp('rev-1', 'valid'))).toBe('stale')
    expect(getServerValidationState('rev-1', stamp('rev-1', 'pending'))).toBe('pending')
    expect(getServerValidationState('rev-1', stamp('rev-1', 'invalid'))).toBe('invalid')
    expect(getServerValidationState('rev-1', stamp('rev-1', 'valid'))).toBe('valid')
  })

  it('allows publishing only a revision stamped valid', () => {
    expect(evaluatePublishGuard('rev-1', stamp('rev-1', 'valid'))).toEqual({allowed: true})
    expect(evaluatePublishGuard('rev-2', stamp('rev-1', 'valid'))).toMatchObject({
      allowed: false,
      state: 'stale',
    })
    expect(evaluatePublishGuard('rev-1', stamp('rev-1', 'pending'))).toMatchObject({
      allowed: false,
      state: 'pending',
    })
    expect(evaluatePublishGuard('rev-1', undefined)).toMatchObject({
      allowed: false,
      state: 'unverified',
    })
  })

  it('summarises the stamps of a release', () => {
    const summary = summarizeValidationStamps([
      {_rev: 'a', _stamp: stamp('a', 'valid')},
      {_rev: 'b', _stamp: stamp('b', 'invalid')},
      {_rev: 'c', _stamp: stamp('c', 'pending')},
      {_rev: 'd2', _stamp: stamp('d1', 'invalid')},
      {_rev: 'e', _stamp: null},
    ])

    expect(summary).toEqual({
      documents: 5,
      states: {valid: 1, invalid: 1, pending: 1, stale: 1, unverified: 1},
      errors: 1,
      warnings: 0,
      pending: 1,
      canPublish: false,
    })
    expect(summarizeValidationStamps([{_rev: 'a', _stamp: stamp('a', 'valid')}]).canPublish).toBe(
      true,
    )
  })

  it('stores the findings on one side document per document id', async () => {
    const evaluation = await createServerValidator({types: [article]}).validate(
      createDocument({title: 'Hello'}),
      {now},
    )

    expect(createValidationStampDocument('drafts.article-1', evaluation)).toEqual({
      _id: 'validationStamp.drafts.article-1',
      _type: 'sanity.validationStamp',
      documentId: 'drafts.article-1',
      ...evaluation.stamp,
      findings: [],
      pendingChecks: [{path: ['handle']}],
    })
  })

  it('stores Tier 1 on the document with a weak reference to its findings', () => {
    const tier1 = stamp('rev-1', 'valid')
    const stored = createDocumentValidationStamp('drafts.article-1', tier1)

    expect(stored).toEqual({
      ...tier1,
      details: {_type: 'reference', _ref: 'validationStamp.drafts.article-1', _weak: true},
    })
    expect(getDocumentValidationStamp({_stamp: stored})).toEqual(stored)
    expect(getDocumentValidationStamp({_stamp: 'something else'})).toBeNull()
    expect(getDocumentValidationStamp({})).toBeNull()
    expect(getDocumentValidationStamp(undefined)).toBeNull()
  })

  it('gives every perspective of a document its own stamp id', () => {
    expect(getValidationStampId('article-1')).toBe('validationStamp.published.article-1')
    expect(getValidationStampId('drafts.article-1')).toBe('validationStamp.drafts.article-1')
    expect(getValidationStampId('versions.rSpring.article-1')).toBe(
      'validationStamp.release.rSpring.article-1',
    )
  })
})

describe('serveValidationWorker', () => {
  it('answers validate requests in the shared shape', async () => {
    let listener: ((event: {data: ValidationWorkerRequest}) => void) | undefined
    const responses: ValidationWorkerResponse[] = []
    const posted = new Promise<void>((resolve) => {
      serveValidationWorker(
        {
          addEventListener: (_type, next) => {
            listener = next
          },
          postMessage: (message) => {
            responses.push(message)
            resolve()
          },
        },
        createServerValidator({types: [article]}),
      )
    })

    listener?.({data: {type: 'validate', id: 1, document: createDocument({})}})
    await posted

    expect(responses).toMatchObject([
      {
        type: 'result',
        id: 1,
        evaluation: {
          stamp: {status: 'invalid', errors: 1, pending: 1},
          findings: {findings: [{path: ['title'], rule: 'value.required'}]},
        },
      },
    ])
  })
})
