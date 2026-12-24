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

  it('retains rules without a constraint', async () => {
    const schema = await roundtrip(
      [
        {
          name: 'article',
          type: 'document',
          fields: [
            {name: 'count', type: 'number', validation: (rule) => rule.integer()},
            {name: 'contact', type: 'string', validation: (rule) => rule.email()},
            {
              name: 'tags',
              type: 'array',
              of: [{type: 'string'}],
              validation: (rule) => rule.unique(),
            },
          ],
        },
      ],
      format,
    )

    const valid = {count: 3, contact: 'user@example.com', tags: ['a', 'b']}
    await expect(validateDocument({schema, document: {...document, ...valid}})).resolves.toEqual({
      status: 'passed',
      complete: true,
      markers: [],
    })

    const invalid = {count: 3.5, contact: 'invalid', tags: ['a', 'a']}
    const result = await validateDocument({schema, document: {...document, ...invalid}})
    expect(result.markers).toEqual([
      expect.objectContaining({code: validationMarkerCodes.numberInteger, path: ['count']}),
      expect.objectContaining({code: validationMarkerCodes.stringEmail, path: ['contact']}),
      expect.objectContaining({code: validationMarkerCodes.arrayDuplicateItem, path: ['tags', 0]}),
      expect.objectContaining({code: validationMarkerCodes.arrayDuplicateItem, path: ['tags', 1]}),
    ])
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

describe('rules implied by the type', () => {
  const to = [{type: 'article'}]

  function extractField(field: Record<string, unknown>) {
    const source = createSchema({
      name: 'source',
      types: [
        {name: 'emailAlias', type: 'email'},
        {name: 'article', type: 'document', fields: [{name: 'value', ...field}]},
      ] as SchemaTypeDefinition[],
    })
    const types = JSON.parse(JSON.stringify(extractManifestSchemaTypes(source)))
    const article = types.find((type: {name: string}) => type.name === 'article')
    return {types, validation: article.fields[0].validation}
  }

  it.each([
    {type: 'email'},
    {type: 'emailAlias'},
    {type: 'reference', to},
    {type: 'email', validation: (rule: Rule) => rule.email()},
  ])('are left out for a $type field', (field) => {
    expect(extractField(field).validation).toBeUndefined()
  })

  it('are left out next to an authored rule', () => {
    const validation = (rule: Rule) => rule.required().error('Pick one')
    expect(extractField({type: 'reference', to, validation}).validation).toEqual([
      {level: 'error', message: 'Pick one', rules: [{flag: 'presence', constraint: 'required'}]},
    ])
  })

  it('are kept when only they carry the authored level and message', async () => {
    const {types, validation} = extractField({
      type: 'email',
      validation: (rule: Rule) => rule.warning('Check the address'),
    })
    expect(validation).toEqual([
      {level: 'warning', message: 'Check the address', rules: [{flag: 'email'}]},
    ])

    const schema = inferFromSchema(createSchemaFromManifestTypes({name: 'rebuilt', types}))
    const result = await validateDocument({schema, document: {...document, value: 'invalid'}})
    expect(result.markers).toEqual([
      expect.objectContaining({level: 'warning', message: 'Check the address'}),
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
