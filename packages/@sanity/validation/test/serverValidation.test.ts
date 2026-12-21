import {createClient, type SanityClient} from '@sanity/client'
import {defineField, defineType, type SanityDocument} from '@sanity/types'
import {describe, expect, it, vi} from 'vitest'

import {
  createServerValidator,
  createValidationStampDocument,
  evaluatePublishGuard,
  getServerValidationState,
  getValidationStampId,
  NOT_SERVER_EVALUABLE_RULE,
  serveValidationWorker,
  summarizeValidationStamps,
  VALIDATION_STAMP_PROJECTION,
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

  it('records validation factories, hidden callbacks, and truthiness checks on currentUser as not server-evaluable', async () => {
    const userDependent = defineType({
      name: 'userDependent',
      type: 'document',
      fields: [
        defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
        defineField({
          name: 'factoryRole',
          type: 'string',
          validation: (rule, context) =>
            context?.currentUser?.roles.some((role) => role.name === 'administrator')
              ? rule.required()
              : rule,
        }),
        defineField({
          name: 'factoryTruthiness',
          type: 'string',
          validation: (rule, context) => (context?.currentUser ? rule.required() : rule),
        }),
        defineField({
          name: 'hiddenByUser',
          type: 'string',
          hidden: ({currentUser}) => currentUser?.id !== 'admin',
          validation: (rule) =>
            rule.custom((value, context) =>
              context.hidden || value ? true : 'Admin field is required',
            ),
        }),
        defineField({
          name: 'customTruthiness',
          type: 'string',
          validation: (rule) =>
            rule.custom((_value, context) => (context.currentUser ? 'User present' : true)),
        }),
      ],
    })

    const userValidator = createServerValidator({types: [userDependent]})
    const {stamp, findings} = await userValidator.validate(
      {
        _createdAt: '2026-12-21T00:00:00.000Z',
        _id: 'drafts.user-dep-1',
        _rev: 'rev-1',
        _type: 'userDependent',
        _updatedAt: '2026-12-21T00:00:00.000Z',
        title: 'Hello',
        customTruthiness: 'value',
      },
      {now},
    )

    expect(stamp).toMatchObject({status: 'valid', errors: 0, skipped: 4})
    expect(findings.findings).toEqual([
      {
        path: ['factoryRole'],
        rule: NOT_SERVER_EVALUABLE_RULE,
        level: 'info',
        message: expect.any(String),
      },
      {
        path: ['factoryTruthiness'],
        rule: NOT_SERVER_EVALUABLE_RULE,
        level: 'info',
        message: expect.any(String),
      },
      {
        path: ['hiddenByUser'],
        rule: NOT_SERVER_EVALUABLE_RULE,
        level: 'info',
        message: expect.any(String),
      },
      {
        path: ['customTruthiness'],
        rule: NOT_SERVER_EVALUABLE_RULE,
        level: 'info',
        message: expect.any(String),
      },
    ])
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

  it('stores Tier 1 and Tier 2 on one side document per document id', async () => {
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
    expect(VALIDATION_STAMP_PROJECTION).toBe(
      '"_stamp": *[_id in path("validationStamp.**") && documentId == ^._id][0]{rev, status, errors, warnings, pending, skipped, checkedAt}',
    )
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
