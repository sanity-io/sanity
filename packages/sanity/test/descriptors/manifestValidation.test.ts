import {SanityClient} from '@sanity/client'
import {convertToDefinition, type SchemaSummary} from '@sanity/schema-descriptor-utils'
import {
  createSchemaFromManifestTypes,
  DescriptorConverter,
  extractManifestSchemaTypes,
  validationFromManifest,
} from '@sanity/schema/_internal'
import {type Rule, type SchemaTypeDefinition} from '@sanity/types'
import {validateDocument, validationMarkerCodes} from '@sanity/validation'
import {inferFromSchema} from '@sanity/validation/_internal'
import {describe, expect, it, vi} from 'vitest'

import {createSchema} from '../../src/core/schema/createSchema'

const document = {
  _id: 'article-id',
  _type: 'article',
  _rev: 'revision',
  _createdAt: '2026-01-01T00:00:00.000Z',
  _updatedAt: '2026-01-01T00:00:00.000Z',
}

async function roundtrip(types: SchemaTypeDefinition[], format: 'manifest' | 'descriptor') {
  const source = createSchema({name: 'source', types})
  let manifestTypes: unknown[]
  if (format === 'manifest') {
    manifestTypes = extractManifestSchemaTypes(source)
  } else {
    const descriptor = await new DescriptorConverter().get(source)
    const localNames = source.getLocalTypeNames()
    const values = Object.values(descriptor.objectValues)
    // Simulate the JSON schema summary returned by the descriptors API, including hoisted fields.
    const summary: SchemaSummary = JSON.parse(
      JSON.stringify({
        types: Object.fromEntries(
          values
            .filter(
              (value) =>
                value.type === 'sanity.schema.namedType' &&
                typeof value.name === 'string' &&
                localNames.includes(value.name),
            )
            .map((value) => [value.name, value.typeDef]),
        ),
        hoisted: Object.fromEntries(
          values
            .filter((value) => value.type === 'sanity.schema.hoisted')
            .map((value) => [value.key, value.value]),
        ),
        registries: [],
      }),
    )
    manifestTypes = convertToDefinition(summary, {format: 'manifest'}).types
  }
  return inferFromSchema(
    createSchemaFromManifestTypes({
      name: 'reconstructed',
      types: JSON.parse(JSON.stringify(manifestTypes)),
    }),
  )
}

function createValidationClient() {
  const request = vi.fn(async () => ({result: true}))
  const client = new SanityClient(request, {
    projectId: 'test',
    dataset: 'production',
    apiVersion: '2025-02-19',
    useCdn: false,
  })
  return {client, request}
}

describe.each(['manifest', 'descriptor'] as const)('%s validation roundtrip', (format) => {
  it.each([
    {type: 'email', value: 'invalid', code: validationMarkerCodes.stringEmail},
    {type: 'url', value: 'invalid', code: validationMarkerCodes.stringUrlInvalid},
    {type: 'date', value: 'invalid', code: validationMarkerCodes.dateInvalidFormat},
    {type: 'datetime', value: 'invalid', code: validationMarkerCodes.dateInvalidFormat},
  ])('retains $type validation with custom callbacks disabled', async ({type, value, code}) => {
    const schema = await roundtrip(
      [
        {name: 'alias', type},
        {name: 'article', type: 'document', fields: [{name: 'value', type: 'alias'}]},
      ],
      format,
    )
    const result = await validateDocument({schema, document: {...document, value}})
    expect(result.complete).toBe(true)
    expect(result.markers).toEqual([expect.objectContaining({code, path: ['value']})])
  })

  it.each(['slug', 'customSlug', 'nestedSlug'])(
    'restores built-in %s validation without unavailable custom callbacks',
    async (type) => {
      const schema = await roundtrip(
        [
          {name: 'customSlug', type: 'slug'},
          {name: 'nestedSlug', type: 'customSlug'},
          {
            name: 'article',
            type: 'document',
            fields: [{name: 'slug', type, validation: (rule: Rule) => rule.required()}],
          },
        ],
        format,
      )
      const {client, request} = createValidationClient()

      // Both managed Studios and headless callers must retain the built-in checks.
      await Promise.all(
        [false, true].map((customValidation) =>
          expect(
            validateDocument({
              schema,
              client,
              customValidation,
              document: {...document, slug: {_type: type, current: 'hello'}},
            }),
          ).resolves.toEqual({status: 'passed', complete: true, markers: []}),
        ),
      )
      expect(request).toHaveBeenCalledTimes(2)

      request.mockResolvedValue({result: false})
      const duplicate = await validateDocument({
        schema,
        client,
        customValidation: false,
        document: {...document, slug: {_type: type, current: 'hello'}},
      })
      expect(duplicate.markers).toEqual([
        expect.objectContaining({code: validationMarkerCodes.slugNotUnique, path: ['slug']}),
      ])

      const malformed = await validateDocument({
        schema,
        document: {...document, slug: {_type: type, current: ' '}},
      })
      expect(malformed.markers).toContainEqual(
        expect.objectContaining({code: validationMarkerCodes.slugMissingCurrent, path: ['slug']}),
      )

      const missing = await validateDocument({schema, document})
      expect(missing.markers).toContainEqual(
        expect.objectContaining({code: validationMarkerCodes.valueRequired, path: ['slug']}),
      )
    },
  )

  it('restores optional slug rules inside nested array members', async () => {
    const schema = await roundtrip(
      [
        {
          name: 'article',
          type: 'document',
          fields: [
            {name: 'slug', type: 'slug'},
            {
              name: 'sections',
              type: 'array',
              of: [{type: 'object', fields: [{name: 'slug', type: 'slug'}]}],
            },
          ],
        },
      ],
      format,
    )
    await expect(validateDocument({schema, document})).resolves.toEqual({
      status: 'passed',
      complete: true,
      markers: [],
    })
    const result = await validateDocument({
      schema,
      document: {...document, sections: [{_key: 'section', slug: {current: ' '}}]},
    })
    expect(result.markers).toContainEqual(
      expect.objectContaining({
        code: validationMarkerCodes.slugMissingCurrent,
        path: ['sections', {_key: 'section'}, 'slug'],
      }),
    )
  })

  it('reports a list option violation once', async () => {
    const schema = await roundtrip(
      [
        {
          name: 'article',
          type: 'document',
          fields: [{name: 'value', type: 'string', options: {list: ['low', 'high']}}],
        },
      ],
      format,
    )
    const result = await validateDocument({schema, document: {...document, value: 'medium'}})
    expect(result.markers).toHaveLength(1)
  })

  it('keeps unavailable user-authored validators visible to callers', async () => {
    const schema = await roundtrip(
      [
        {
          name: 'article',
          type: 'document',
          fields: [
            {name: 'slug', type: 'slug', validation: (rule: Rule) => rule.custom(() => true)},
          ],
        },
      ],
      format,
    )
    const options = {schema, document: {...document, slug: {current: 'hello'}}}
    const {client} = createValidationClient()
    await expect(validateDocument({...options, client, customValidation: false})).resolves.toEqual({
      status: 'notEvaluated',
      complete: false,
      markers: [],
    })
    const result = await validateDocument({...options, client})
    expect(result.complete).toBe(false)
    expect(result.markers).toEqual([
      expect.objectContaining({
        message: expect.stringContaining('reconstructed from a serialized schema manifest'),
        path: ['slug'],
      }),
    ])
  })
})

describe('validationFromManifest', () => {
  function extractFieldValidation(type: string, validation: (rule: Rule) => unknown): unknown {
    const source = createSchema({
      name: 'source',
      types: [{name: 'article', type: 'document', fields: [{name: 'value', type, validation}]}],
    })
    const [article] = JSON.parse(JSON.stringify(extractManifestSchemaTypes(source)))
    return article.fields[0].validation
  }

  function validateValue(type: string, manifestValidation: unknown, value: unknown) {
    const schema = createSchema({
      name: 'rebuilt',
      types: [
        {
          name: 'article',
          type: 'document',
          fields: [{name: 'value', type, validation: validationFromManifest(manifestValidation)}],
        },
      ],
    })
    return validateDocument({
      schema,
      document: value === undefined ? document : {...document, value},
    })
  }

  it.each([
    {
      name: 'required',
      type: 'string',
      validation: (rule: Rule) => rule.required(),
      valid: 'present',
      invalid: undefined,
      code: validationMarkerCodes.valueRequired,
    },
    {
      name: 'min',
      type: 'string',
      validation: (rule: Rule) => rule.min(3),
      valid: 'abc',
      invalid: 'ab',
      code: validationMarkerCodes.stringMinimumLength,
    },
    {
      name: 'max',
      type: 'string',
      validation: (rule: Rule) => rule.max(60),
      valid: 'a'.repeat(60),
      invalid: 'a'.repeat(61),
      code: validationMarkerCodes.stringMaximumLength,
    },
    {
      name: 'length',
      type: 'string',
      validation: (rule: Rule) => rule.length(4),
      valid: 'abcd',
      invalid: 'abc',
      code: validationMarkerCodes.stringExactLength,
    },
    {
      name: 'regex',
      type: 'string',
      validation: (rule: Rule) => rule.regex(/^[a-z]+$/i),
      valid: 'Abc',
      invalid: 'abc1',
      code: validationMarkerCodes.stringRegexMismatch,
    },
    {
      name: 'uri',
      type: 'url',
      validation: (rule: Rule) => rule.uri({scheme: ['https']}),
      valid: 'https://example.com',
      invalid: 'http://example.com',
      code: validationMarkerCodes.stringUrlSchemeNotAllowed,
    },
    {
      name: 'number range',
      type: 'number',
      validation: (rule: Rule) => rule.min(1).max(5),
      valid: 3,
      invalid: 6,
      code: validationMarkerCodes.numberMaximum,
    },
  ])('rebuilds an extracted $name rule', async ({type, validation, valid, invalid, code}) => {
    const manifestValidation = extractFieldValidation(type, validation)

    await expect(validateValue(type, manifestValidation, valid)).resolves.toEqual({
      status: 'passed',
      complete: true,
      markers: [],
    })
    const result = await validateValue(type, manifestValidation, invalid)
    expect(result.markers).toEqual([expect.objectContaining({code, path: ['value']})])
  })

  it('keeps the level and message of a group', async () => {
    const manifestValidation = extractFieldValidation('string', (rule) =>
      rule.max(5).warning('Keep it short'),
    )

    const result = await validateValue('string', manifestValidation, 'too long')
    expect(result.markers).toEqual([
      expect.objectContaining({level: 'warning', message: 'Keep it short', path: ['value']}),
    ])
  })

  it.each([
    {
      name: 'either',
      validation: (rule: Rule) => rule.either([rule.min(5), rule.uppercase()]),
      valid: ['ABC', 'abcde', undefined],
      invalid: 'abc',
      code: validationMarkerCodes.ruleEitherFailed,
    },
    {
      name: 'all',
      validation: (rule: Rule) => rule.all([rule.min(5), rule.uppercase()]),
      valid: ['ABCDE', undefined],
      invalid: 'abcde',
      code: validationMarkerCodes.ruleAllFailed,
    },
  ])('rebuilds an extracted $name rule', async ({validation, valid, invalid, code}) => {
    const schema = await roundtrip(
      [
        {
          name: 'article',
          type: 'document',
          fields: [{name: 'value', type: 'string', validation}],
        },
      ],
      'manifest',
    )

    for (const value of valid) {
      await expect(validateDocument({schema, document: {...document, value}})).resolves.toEqual({
        status: 'passed',
        complete: true,
        markers: [],
      })
    }
    const result = await validateDocument({schema, document: {...document, value: invalid}})
    expect(result.complete).toBe(true)
    expect(result.markers).toEqual([expect.objectContaining({code, path: ['value']})])
  })

  it('keeps the messages inside an either rule and the level of its group', async () => {
    const manifestValidation = extractFieldValidation('string', (rule) =>
      rule
        .either([rule.min(5).error('Write more'), rule.uppercase().error('Use capitals')])
        .warning(),
    )

    const result = await validateValue('string', manifestValidation, 'abc')
    expect(result.markers).toEqual([
      expect.objectContaining({level: 'warning', message: 'Write more or Use capitals'}),
    ])
  })

  it('rebuilds an either rule inside an all rule', async () => {
    const child = (spec: object) => ({_type: 'String', _level: 'error', _rules: [spec]})
    const either = {
      flag: 'either',
      constraint: [
        child({flag: 'min', constraint: 5}),
        child({flag: 'stringCasing', constraint: 'uppercase'}),
      ],
    }
    const manifestValidation = [
      {rules: [{flag: 'all', constraint: [child(either), child({flag: 'max', constraint: 8})]}]},
    ]

    await expect(validateValue('string', manifestValidation, 'ABC')).resolves.toEqual({
      status: 'passed',
      complete: true,
      markers: [],
    })
    for (const value of ['abc', 'abcdefghi']) {
      const result = await validateValue('string', manifestValidation, value)
      expect(result.complete).toBe(true)
      expect(result.markers).toEqual([
        expect.objectContaining({code: validationMarkerCodes.ruleAllFailed, path: ['value']}),
      ])
    }
  })

  it.each([
    {
      name: 'regex',
      type: 'string',
      validation: (rule: Rule) => rule.either([rule.regex(/^x/), rule.min(5)]),
      value: 'abc',
    },
    {
      name: 'valid',
      type: 'string',
      validation: (rule: Rule) => rule.either([rule.valid(['x', 'y']), rule.min(5)]),
      value: 'abc',
    },
    {
      name: 'uri',
      type: 'string',
      validation: (rule: Rule) => rule.either([rule.uri({scheme: ['https']}), rule.min(50)]),
      value: 'http://example.com',
    },
    {
      name: 'field reference',
      type: 'number',
      validation: (rule: Rule) => rule.either([rule.min(rule.valueOfField('other')), rule.min(5)]),
      value: 1,
    },
    {
      name: 'either',
      type: 'string',
      validation: (rule: Rule) =>
        rule.all([rule.either([rule.min(5), rule.uppercase()]), rule.max(8)]),
      value: 'ABC',
    },
    {
      name: 'all',
      type: 'string',
      validation: (rule: Rule) =>
        rule.either([rule.all([rule.min(5), rule.uppercase()]), rule.max(1)]),
      value: 'ABCDE',
    },
  ])(
    'reports a nested $name rule that lost its value as not evaluated',
    async ({type, validation, value}) => {
      const manifestValidation = extractFieldValidation(type, validation)

      await expect(validateValue(type, manifestValidation, value)).resolves.toEqual({
        status: 'notEvaluated',
        complete: false,
        markers: [],
      })
    },
  )

  it('still runs the other rules of a group when one lost its value', async () => {
    const manifestValidation = extractFieldValidation('string', (rule) =>
      rule.all([rule.regex(/^a/), rule.min(5)]),
    )

    const result = await validateValue('string', manifestValidation, 'abc')
    expect(result).toMatchObject({status: 'failed', complete: false})
    expect(result.markers).toEqual([
      expect.objectContaining({code: validationMarkerCodes.ruleAllFailed, path: ['value']}),
    ])
  })

  it.each([
    {
      name: 'integer',
      type: 'number',
      validation: (rule: Rule) => rule.all([rule.integer(), rule.min(1)]),
      valid: 2,
      invalid: 1.5,
    },
    {
      name: 'unique',
      type: 'tags',
      validation: (rule: Rule) => rule.all([rule.unique(), rule.min(1)]),
      valid: ['a', 'b'],
      invalid: ['a', 'a'],
    },
    {
      name: 'email',
      type: 'string',
      validation: (rule: Rule) => rule.all([rule.email(), rule.min(1)]),
      valid: 'name@example.com',
      invalid: 'name',
    },
  ])(
    'runs a nested $name rule, which never has a value',
    async ({type, validation, valid, invalid}) => {
      const schema = await roundtrip(
        [
          {name: 'tags', type: 'array', of: [{type: 'string'}]},
          {name: 'article', type: 'document', fields: [{name: 'value', type, validation}]},
        ],
        'manifest',
      )

      await expect(
        validateDocument({schema, document: {...document, value: valid}}),
      ).resolves.toEqual({status: 'passed', complete: true, markers: []})
      const result = await validateDocument({schema, document: {...document, value: invalid}})
      expect(result.complete).toBe(true)
      expect(result.markers).toEqual([
        expect.objectContaining({code: validationMarkerCodes.ruleAllFailed, path: ['value']}),
      ])
    },
  )

  it('reports a custom rule inside an either rule as not evaluated', async () => {
    const custom = vi.fn(() => 'Never valid')
    const manifestValidation = extractFieldValidation('string', (rule) =>
      rule.either([rule.custom(custom), rule.min(5)]),
    )

    await expect(validateValue('string', manifestValidation, 'abc')).resolves.toEqual({
      status: 'notEvaluated',
      complete: false,
      markers: [],
    })
    expect(custom).not.toHaveBeenCalled()
  })

  it('does not let implied url rules fail every child of an either rule', async () => {
    const manifestValidation = extractFieldValidation('url', (rule) =>
      rule.either([rule.min(30), rule.max(10)]),
    )
    const schema = createSchema({
      name: 'rebuilt',
      types: [
        {
          name: 'article',
          type: 'document',
          fields: [
            {name: 'value', type: 'url', validation: validationFromManifest(manifestValidation)},
          ],
        },
      ],
    })
    const {client} = createValidationClient()
    const value = 'https://example.com'
    await expect(validateDocument({schema, document: {...document, value}})).resolves.toEqual({
      status: 'failed',
      complete: true,
      markers: [
        expect.objectContaining({code: validationMarkerCodes.ruleEitherFailed, path: ['value']}),
      ],
    })
    await expect(
      validateDocument({schema, client, document: {...document, value}}),
    ).resolves.toEqual({
      status: 'failed',
      complete: true,
      markers: [
        expect.objectContaining({code: validationMarkerCodes.ruleEitherFailed, path: ['value']}),
      ],
    })

    const invalid = await validateDocument({
      schema,
      client,
      document: {...document, value: 'not a url'},
    })
    expect(invalid.complete).toBe(true)
    expect(invalid.markers).toEqual([
      expect.objectContaining({code: validationMarkerCodes.stringUrlInvalid, path: ['value']}),
    ])
  })

  it('does not let an implied list rule fail every child of an either rule', async () => {
    const source = createSchema({
      name: 'source',
      types: [
        {
          name: 'article',
          type: 'document',
          fields: [
            {
              name: 'value',
              type: 'string',
              options: {list: ['low', 'high']},
              validation: (rule: Rule) => rule.either([rule.min(1), rule.max(10)]),
            },
          ],
        },
      ],
    })
    const [article] = JSON.parse(JSON.stringify(extractManifestSchemaTypes(source)))
    const {validation, options} = article.fields[0]
    const schema = createSchema({
      name: 'rebuilt',
      types: [
        {
          name: 'article',
          type: 'document',
          fields: [
            {
              name: 'value',
              type: 'string',
              options,
              validation: validationFromManifest(validation),
            },
          ],
        },
      ],
    })
    const {client} = createValidationClient()

    await expect(
      validateDocument({schema, client, document: {...document, value: 'low'}}),
    ).resolves.toEqual({status: 'passed', complete: true, markers: []})

    const result = await validateDocument({
      schema,
      client,
      document: {...document, value: 'medium'},
    })
    expect(result.complete).toBe(true)
    expect(result.markers).toEqual([
      expect.objectContaining({code: validationMarkerCodes.valueNotAllowed, path: ['value']}),
    ])
  })

  it('does not turn built-in slug checks inside an either rule into unavailable validators', async () => {
    const manifestValidation = extractFieldValidation('slug', (rule) =>
      rule.either([rule.required()]),
    )
    const schema = createSchema({
      name: 'rebuilt',
      types: [
        {
          name: 'article',
          type: 'document',
          fields: [
            {name: 'slug', type: 'slug', validation: validationFromManifest(manifestValidation)},
          ],
        },
      ],
    })
    const {client} = createValidationClient()
    const options = {
      schema,
      client,
      document: {...document, slug: {_type: 'slug', current: 'hello'}},
    }

    await expect(validateDocument({...options, customValidation: false})).resolves.toEqual({
      status: 'passed',
      complete: true,
      markers: [],
    })
    await expect(validateDocument(options)).resolves.toEqual({
      status: 'passed',
      complete: true,
      markers: [],
    })
  })

  it('still reports a nested uri rule on a url field that lost its scheme', async () => {
    const manifestValidation = extractFieldValidation('url', (rule) =>
      rule.either([rule.uri({scheme: ['https']}), rule.min(50)]),
    )

    await expect(validateValue('url', manifestValidation, 'http://example.com')).resolves.toEqual({
      status: 'notEvaluated',
      complete: false,
      markers: [],
    })
  })

  it('runs field rules nested in an either rule', async () => {
    const source = createSchema({
      name: 'source',
      types: [
        {
          name: 'article',
          type: 'document',
          fields: [
            {
              name: 'value',
              type: 'object',
              fields: [
                {name: 'foo', type: 'string'},
                {name: 'bar', type: 'string'},
              ],
              validation: (rule: Rule) =>
                rule.either([
                  rule.fields({foo: (fieldRule: Rule) => fieldRule.required()}),
                  rule.fields({bar: (fieldRule: Rule) => fieldRule.required()}),
                ]),
            },
          ],
        },
      ],
    })
    const [article] = JSON.parse(JSON.stringify(extractManifestSchemaTypes(source)))
    const schema = createSchema({
      name: 'rebuilt',
      types: [
        {
          name: 'article',
          type: 'document',
          fields: [
            {
              name: 'value',
              type: 'object',
              fields: [
                {name: 'foo', type: 'string'},
                {name: 'bar', type: 'string'},
              ],
              validation: validationFromManifest(article.fields[0].validation),
            },
          ],
        },
      ],
    })

    await expect(
      validateDocument({schema, document: {...document, value: {foo: 'ok', bar: 'ok'}}}),
    ).resolves.toEqual({status: 'passed', complete: true, markers: []})

    const result = await validateDocument({schema, document: {...document, value: {}}})
    expect(result.complete).toBe(true)
    expect(result.markers).toEqual([
      expect.objectContaining({code: validationMarkerCodes.valueRequired, path: ['value', 'foo']}),
      expect.objectContaining({code: validationMarkerCodes.valueRequired, path: ['value', 'bar']}),
    ])
  })

  it('runs field rules nested in an all rule', async () => {
    const source = createSchema({
      name: 'source',
      types: [
        {
          name: 'article',
          type: 'document',
          fields: [
            {
              name: 'value',
              type: 'object',
              fields: [
                {name: 'foo', type: 'string'},
                {name: 'bar', type: 'string'},
              ],
              validation: (rule: Rule) =>
                rule.all([
                  rule.required(),
                  rule.fields({
                    foo: (fieldRule: Rule) => fieldRule.required(),
                    bar: (fieldRule: Rule) => fieldRule.min(2),
                  }),
                ]),
            },
          ],
        },
      ],
    })
    const [article] = JSON.parse(JSON.stringify(extractManifestSchemaTypes(source)))
    const schema = createSchema({
      name: 'rebuilt',
      types: [
        {
          name: 'article',
          type: 'document',
          fields: [
            {
              name: 'value',
              type: 'object',
              fields: [
                {name: 'foo', type: 'string'},
                {name: 'bar', type: 'string'},
              ],
              validation: validationFromManifest(article.fields[0].validation),
            },
          ],
        },
      ],
    })

    await expect(
      validateDocument({schema, document: {...document, value: {foo: 'a', bar: 'ab'}}}),
    ).resolves.toEqual({status: 'passed', complete: true, markers: []})

    const result = await validateDocument({
      schema,
      document: {...document, value: {foo: 'a', bar: 'a'}},
    })
    expect(result.complete).toBe(true)
    expect(result.markers).toEqual([
      expect.objectContaining({
        code: validationMarkerCodes.stringMinimumLength,
        path: ['value', 'bar'],
      }),
    ])
  })

  it('reports an inferred list rule once', async () => {
    const source = createSchema({
      name: 'source',
      types: [
        {
          name: 'article',
          type: 'document',
          fields: [{name: 'value', type: 'string', options: {list: ['low', 'high']}}],
        },
      ],
    })
    const [article] = JSON.parse(JSON.stringify(extractManifestSchemaTypes(source)))
    const {validation, options} = article.fields[0]
    const schema = createSchema({
      name: 'rebuilt',
      types: [
        {
          name: 'article',
          type: 'document',
          fields: [
            {
              name: 'value',
              type: 'string',
              options,
              validation: validationFromManifest(validation),
            },
          ],
        },
      ],
    })

    const result = await validateDocument({schema, document: {...document, value: 'medium'}})
    expect(result.markers).toHaveLength(1)
  })

  it('rebuilds rules without a constraint', async () => {
    const result = await validateValue('string', [{rules: [{flag: 'email'}]}], 'invalid')
    expect(result.markers).toEqual([
      expect.objectContaining({code: validationMarkerCodes.stringEmail, path: ['value']}),
    ])
  })

  it('reports a custom rule as not evaluated instead of running it', async () => {
    const custom = vi.fn(() => 'Never valid')
    const manifestValidation = extractFieldValidation('string', (rule) =>
      rule.required().custom(custom),
    )

    await expect(validateValue('string', manifestValidation, 'present')).resolves.toEqual({
      status: 'notEvaluated',
      complete: false,
      markers: [],
    })
    const missing = await validateValue('string', manifestValidation, undefined)
    expect(missing.complete).toBe(false)
    expect(missing.markers).toEqual([
      expect.objectContaining({code: validationMarkerCodes.valueRequired, path: ['value']}),
    ])
    expect(custom).not.toHaveBeenCalled()
  })

  it.each([undefined, null, 'required', [null, 1]])('ignores malformed input %j', (input) => {
    expect(validationFromManifest(input)).toEqual([])
  })
})
