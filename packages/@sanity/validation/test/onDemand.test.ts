import {createClient} from '@sanity/client'
import {
  defineArrayMember,
  defineField,
  defineType,
  type Rule,
  type SanityDocument,
  type SchemaTypeDefinition,
} from '@sanity/types'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {createServerValidator, createValidateOnDemandHandler} from '../src/functions'
import {type OnDemandValidationResult, resolveValidationStackId, validate} from '../src/on-demand'

const article = defineType({
  name: 'article',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      validation: (rule) => [
        rule.required().max(20),
        rule.custom((value) => (value === 'Untitled' ? 'Pick another title' : true)),
        rule.custom((value) => (value === 'Hm' ? {message: 'Too vague', code: 'vague'} : true)),
      ],
    }),
    defineField({
      name: 'handle',
      type: 'string',
      validation: (rule) =>
        rule.custom(async (value, context) => {
          if (value === 'crash') throw new Error('No connection')
          const client = context.getClient({apiVersion: '2025-01-01'})
          const query = 'count(*[handle == $value && _id != $id])'
          const count = await client.fetch<number>(query, {value, id: context.document?._id})
          return count > 0 ? 'Handle is already taken' : true
        }),
    }),
    defineField({
      name: 'tags',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'string',
          validation: (rule) => rule.custom((value) => (value === 'bad' ? 'Not this one' : true)),
        }),
      ],
    }),
    defineField({
      name: 'ownerNote',
      type: 'string',
      validation: (rule) =>
        rule.custom((value, context) =>
          value && !context.currentUser?.roles.length ? 'Only owners can write this' : true,
        ),
    }),
    {
      name: 'link',
      type: 'string',
      // `either` is not in the typings of a string's rule
      validation: (rule: Rule) =>
        rule.either([rule.email(), rule.custom((value) => value === 'none' || 'Not none')]),
    },
    ...(['all', 'either'] as const).map((flag) => ({
      name: `${flag}Owner`,
      type: 'string',
      validation: (rule: Rule) =>
        rule[flag]([
          rule.email(),
          rule.custom((_, context) => Boolean(context.currentUser?.roles.length) || 'Not yours'),
        ]),
    })),
    {
      name: 'allOwnerHint',
      type: 'string',
      validation: (rule: Rule) =>
        rule
          .all([
            rule.email(),
            rule.custom((_, context) => Boolean(context.currentUser?.roles.length) || 'Not yours'),
          ])
          .warning(),
    },
  ],
})

function setup({
  documents = [],
  taken = 0,
  dataset = 'production',
  token = 'secret',
  types = [article],
}: {
  documents?: Partial<SanityDocument>[]
  taken?: number
  dataset?: string | null
  token?: string | null
  types?: SchemaTypeDefinition[]
} = {}) {
  const queries: {url: string; params: URLSearchParams}[] = []
  const fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : input)
    queries.push({url: url.href, params: url.searchParams})
    expect(init?.method ?? 'GET').toBe('GET')
    const query = url.searchParams.get('query')
    const result = query === '*[_id in $ids]' ? documents : taken
    return Response.json({result, ms: 1, query})
  }
  const handler = createValidateOnDemandHandler(createServerValidator({types}), 'sv_1')
  const run = (data: unknown) =>
    handler({
      context: {
        clientOptions: {
          projectId: 'abc',
          token: token ?? undefined,
          dataset: dataset ?? undefined,
          resolveFetch: () => fetch,
        },
      },
      event: {data},
    })
  return {run, queries}
}

const summarize = ({status, checks}: OnDemandValidationResult) => ({
  status,
  checks: Object.fromEntries(checks.map((check) => [check.check.name, check.status])),
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe('createValidateOnDemandHandler', () => {
  it('validates stored documents and values, in the order they are given', async () => {
    const {run, queries} = setup({
      documents: [{_id: 'drafts.a', _rev: 'rev-1', _type: 'article', title: 'Hello'}],
    })

    const response = await run({
      documents: [{value: {_type: 'article', title: 'Untitled'}}, {id: 'drafts.a'}],
    })

    expect(response).toMatchObject({
      schemaVersion: 'sv_1',
      results: [
        {documentId: null, status: 'invalid'},
        {documentId: 'drafts.a', revision: 'rev-1', status: 'valid'},
      ],
    })
    expect(response.results[0]).not.toHaveProperty('revision')
    expect(queries[0].params.get('perspective')).toBe('raw')
    expect(queries[0].params.get('$ids')).toBe('["drafts.a"]')
  })

  it('reports the declared rules as one check, and each custom validator as its own', async () => {
    const {run} = setup({taken: 1})

    const {results} = await run({
      documents: [
        {
          value: {
            _type: 'article',
            title: 'Hm',
            handle: 'jo',
            tags: ['fine', 'bad'],
            link: 'jo@example.com',
          },
        },
      ],
    })

    expect(summarize(results[0])).toEqual({
      status: 'invalid',
      checks: {
        'sanity.schemaRules': 'valid',
        'article.title#1': 'valid',
        'article.title#2': 'invalid',
        'article.handle#1': 'invalid',
        'article.tags[]#1': 'invalid',
        'article.ownerNote#1': 'valid',
        // The custom rule in it fails, but one of its rules passing is enough
        'article.link#1': 'valid',
      },
    })
    const titleCheck = results[0].checks.find(({check}) => check.name === 'article.title#2')
    expect(titleCheck).toMatchObject({
      check: {kind: 'validation', mode: 'deferred', version: 'sv_1'},
      stamp: {
        documentId: null,
        outcome: 'invalid',
        failure: null,
        findings: [{path: ['title'], level: 'error', code: 'vague', message: 'Too vague'}],
      },
    })
  })

  it('keeps the validators of an array with several item types apart', async () => {
    const blocked = (rule: Rule) => rule.custom((value) => value !== 'bad' || 'Not this one')
    const block = (name: string, validation: typeof blocked) =>
      defineArrayMember({
        name,
        type: 'object',
        fields: [{name: 'heading', type: 'string', validation}],
      })
    const page = defineType({
      name: 'page',
      type: 'document',
      fields: [
        {name: 'blocks', type: 'array', of: [block('hero', blocked), block('quote', blocked)]},
        {name: 'heroes', type: 'array', of: [block('hero', blocked)]},
        {
          name: 'codes',
          type: 'array',
          of: [
            {type: 'string', validation: blocked},
            {type: 'number', validation: (rule: Rule) => rule.custom(() => true)},
          ],
        },
      ],
    })
    const {run} = setup({types: [page]})

    const {results} = await run({
      documents: [
        {
          value: {
            _type: 'page',
            blocks: [
              {_key: 'a', _type: 'hero', heading: 'fine'},
              {_key: 'b', _type: 'quote', heading: 'bad'},
              {_key: 'c', _type: 'hero', heading: 'fine'},
            ],
            heroes: [{_key: 'a', _type: 'hero', heading: 'fine'}],
            codes: [1, 'bad'],
          },
        },
      ],
    })

    expect(summarize(results[0]).checks).toEqual({
      'sanity.schemaRules': 'valid',
      'page.blocks[hero].heading#1': 'valid',
      'page.blocks[quote].heading#1': 'invalid',
      'page.heroes[].heading#1': 'valid',
      'page.codes[number]#1': 'valid',
      'page.codes[string]#1': 'invalid',
    })
  })

  it('reports a rule the value breaks once, under the check it belongs to', async () => {
    const {run} = setup()

    const {results} = await run({documents: [{value: {_type: 'article'}}]})

    const findings = results[0].checks.flatMap(({check, stamp}) =>
      (stamp?.findings ?? []).map(({code}) => [check.name, code]),
    )
    expect(findings).toEqual([['sanity.schemaRules', 'value.required']])
  })

  it('leaves the custom validators out with `deferred: skip`', async () => {
    const {run, queries} = setup({taken: 1})

    const {results} = await run({
      deferred: 'skip',
      documents: [{value: {_type: 'article', title: 'Untitled', handle: 'jo', link: 'jo'}}],
    })

    expect(summarize(results[0])).toEqual({
      status: 'valid',
      checks: {
        'sanity.schemaRules': 'valid',
        'article.title#1': 'notChecked',
        'article.title#2': 'notChecked',
        'article.handle#1': 'notChecked',
        'article.ownerNote#1': 'notChecked',
        // The declared rule in it fails, which does not settle it without the custom one
        'article.link#1': 'notChecked',
      },
    })
    expect(results[0].checks[1]).not.toHaveProperty('stamp')
    expect(queries).toEqual([])
  })

  it('fails one document without failing the others', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const {run} = setup()

    const {results} = await run({
      documents: [
        {id: 'missing'},
        {value: {title: 'Hello'}},
        {value: {_type: 'other'}},
        {value: {_type: 'article', title: 'Hello', handle: 'crash'}},
        {value: {_type: 'article', title: 'Hello'}},
      ],
    })

    expect(results.map(({status}) => status)).toEqual([
      'failed',
      'failed',
      'failed',
      'failed',
      'valid',
    ])
    expect(results.slice(0, 3).map(({checks}) => checks[0].stamp?.failure?.message)).toEqual([
      'The document does not exist',
      'The value has no `_type`',
      expect.stringContaining("'other'"),
    ])
    const crashed = results[3].checks.find(({status}) => status === 'failed')
    expect(crashed).toMatchObject({
      check: {name: 'article.handle#1'},
      stamp: {failure: {message: expect.stringContaining('No connection')}},
    })
  })

  it('fails a document when a validator needs the current user', async () => {
    const {run} = setup()

    const {results} = await run({
      documents: [{value: {_type: 'article', title: 'Hello', ownerNote: 'Hi'}}],
    })

    expect(summarize(results[0])).toMatchObject({
      status: 'failed',
      checks: {'sanity.schemaRules': 'valid', 'article.ownerNote#1': 'failed'},
    })
    expect(results[0].checks[0].stamp?.findings).toEqual([])
    expect(results[0].checks.at(-1)?.stamp?.failure?.message).toContain('current user')
  })

  it.each([
    {field: 'allOwner', value: 'jo@example.com', status: 'failed'},
    // One of its rules being broken is enough, whatever the other would have said
    {field: 'allOwner', value: 'jo', status: 'invalid'},
    {field: 'allOwnerHint', value: 'jo', status: 'valid'},
    {field: 'allOwnerHint', value: 'jo@example.com', status: 'failed'},
    {field: 'eitherOwner', value: 'jo', status: 'failed'},
    // One of its rules passing is enough, whatever the other would have said
    {field: 'eitherOwner', value: 'jo@example.com', status: 'valid'},
  ])('makes $field $status when a rule in it needs the current user', async (testCase) => {
    const {field, value, status} = testCase
    const {run} = setup()

    const {results} = await run({
      documents: [{value: {_type: 'article', title: 'Hello', [field]: value}}],
    })

    expect(summarize(results[0])).toMatchObject({
      status,
      checks: {'sanity.schemaRules': 'valid', [`article.${field}#1`]: status},
    })
    expect(results[0].checks[0].stamp?.findings).toEqual([])
  })

  it('refuses a malformed request, and one for other rules', async () => {
    const {run} = setup()

    await expect(run({})).rejects.toThrow('Expected a request of')
    await expect(run({documents: [{id: 'a'}, {}]})).rejects.toThrow('documents[1]')
    await expect(run({documents: [{id: 'a', value: {}}]})).rejects.toThrow('documents[0]')
    await expect(run({documents: [{id: null, value: {}}]})).rejects.toThrow('documents[0]')
    await expect(run({documents: [{id: 1}]})).rejects.toThrow('documents[0]')
    await expect(run({documents: [], deferred: 'later'})).rejects.toThrow('deferred')
    await expect(run({documents: [], schemaVersion: 'sv_2'})).rejects.toThrow('sv_1, not sv_2')
  })

  it('reads the dataset in SANITY_VALIDATION_DATASET', async () => {
    const {run, queries} = setup({dataset: null})
    await expect(run({documents: [{id: 'a'}]})).rejects.toThrow('SANITY_VALIDATION_DATASET')

    vi.stubEnv('SANITY_VALIDATION_DATASET', 'staging')
    await run({documents: [{id: 'a'}]})
    expect(queries[0].url).toContain('/data/query/staging')
  })

  it('refuses to run without a token, which would make checks pass that see too little', async () => {
    const {run, queries} = setup({token: null})
    await expect(run({documents: [{id: 'drafts.a'}]})).rejects.toThrow('robotToken')
    expect(queries).toEqual([])
  })
})

interface StackFixture {
  id: string
  functions: string[]
}

let projects = 0

/** A real client for a project of its own, because resolved Stacks are remembered by project. */
function setupClient(stacks: StackFixture[] | {statusCode: number}, stackId?: string) {
  const requests: {method: string; path: string; body: unknown}[] = []
  const fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : input)
    const path = url.pathname.replace(/^\/v[^/]+/, '')
    const body: unknown = typeof init?.body === 'string' ? JSON.parse(init.body) : undefined
    requests.push({method: init?.method ?? 'GET', path: `${path}${url.search}`, body})
    if (path.startsWith('/functions/')) return Response.json({schemaVersion: 'sv_1', results: []})
    if (!Array.isArray(stacks)) {
      return Response.json({message: 'Forbidden'}, {status: stacks.statusCode})
    }
    const summaries = stacks.map(({id}) => ({id, name: `stack-${id}`, resourceCount: 1}))
    if (path === '/blueprints/stacks') return Response.json(summaries)
    const stack = stacks.find(({id}) => path.endsWith(`/${id}`))
    return Response.json({
      ...summaries.find(({id}) => id === stack?.id),
      resources: stack?.functions.map((name) => ({type: 'sanity.function.pubsub', name})),
    })
  }
  const client = createClient({
    projectId: `project${++projects}`,
    dataset: 'production',
    apiVersion: '2025-02-19',
    token: 'secret',
    useCdn: true,
    stackId,
    resolveFetch: () => fetch,
  })
  return {client, requests}
}

describe('validate', () => {
  it('invokes the Function in the Stack that has it, and looks it up once', async () => {
    const {client, requests} = setupClient([
      {id: 'ST-a', functions: ['other']},
      {id: 'ST-b', functions: ['other', 'validate-on-demand']},
    ])
    const request = {documents: [{id: 'drafts.a'}]}

    await expect(validate(client, request)).resolves.toEqual({schemaVersion: 'sv_1', results: []})
    await validate(client, request)

    const invocation = {
      method: 'POST',
      path: '/functions/validate-on-demand/invoke?blueprintStackId=ST-b&sync=true',
      body: {event: {data: request}},
    }
    expect(requests.filter(({method}) => method === 'POST')).toEqual([invocation, invocation])
    expect(requests.filter(({method}) => method === 'GET')).toHaveLength(3)
  })

  it('prefers the option, then the client, then the environment variable', async () => {
    vi.stubEnv('SANITY_VALIDATION_STACK_ID', 'ST-env')
    const {client, requests} = setupClient([])
    const {client: withStackId} = setupClient([], 'ST-client')

    await expect(resolveValidationStackId(client)).resolves.toBe('ST-env')
    await expect(resolveValidationStackId(withStackId)).resolves.toBe('ST-client')
    await expect(resolveValidationStackId(withStackId, {stackId: 'ST-option'})).resolves.toBe(
      'ST-option',
    )
    expect(requests).toEqual([])
  })

  it.each([
    {name: 'no Stack has it', stacks: [{id: 'ST-a', functions: []}], error: 'No Blueprint Stack'},
    {
      name: 'several Stacks have it',
      stacks: ['ST-a', 'ST-b'].map((id) => ({id, functions: ['validate-on-demand']})),
      error: 'ST-a (stack-ST-a), ST-b (stack-ST-b)',
    },
    {name: 'the token may not look', stacks: {statusCode: 403}, error: 'may not read Blueprint'},
  ])('says what to set when $name', async ({stacks, error}) => {
    const {client} = setupClient(stacks)

    const result = validate(client, {documents: []})

    await expect(result).rejects.toThrow(error)
    await expect(result).rejects.toThrow('SANITY_VALIDATION_STACK_ID')
  })
})
