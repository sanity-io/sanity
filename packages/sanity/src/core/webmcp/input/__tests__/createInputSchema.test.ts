import {defineField} from '@sanity/types'
import {describe, expect, test} from 'vitest'

import {defineCapability} from '../../defineCapability'
import {type CapabilityInputField} from '../../types'
import {createInputSchema} from '../createInputSchema'

const base = {
  title: 'Title',
  description: 'Description',
  target: 'studio',
  run: () => null,
} as const

const toSchema = (...input: CapabilityInputField[]) =>
  createInputSchema(defineCapability({...base, name: 'example', input}).input)

const toProperty = (field: CapabilityInputField) => toSchema(field).properties[field.name]

describe('createInputSchema', () => {
  test('describes a capability without input', () => {
    expect(toSchema()).toEqual({type: 'object', properties: {}, additionalProperties: false})
  })

  test('converts the seven field types', () => {
    expect(
      toSchema(
        defineField({name: 'string', type: 'string'}),
        defineField({name: 'text', type: 'text'}),
        defineField({name: 'number', type: 'number'}),
        defineField({name: 'boolean', type: 'boolean'}),
        defineField({name: 'date', type: 'date'}),
        defineField({name: 'datetime', type: 'datetime'}),
        defineField({name: 'url', type: 'url'}),
      ),
    ).toEqual({
      type: 'object',
      properties: {
        string: {type: 'string'},
        text: {type: 'string'},
        number: {type: 'number'},
        boolean: {type: 'boolean'},
        date: {type: 'string', format: 'date'},
        datetime: {type: 'string', format: 'date-time'},
        url: {
          type: 'string',
          description:
            'Rules: an absolute URL with scheme http or https, without a username or password.',
        },
      },
      additionalProperties: false,
    })
  })

  test('includes the title, description, deprecation and initial value', () => {
    expect(
      toProperty(
        defineField({
          name: 'limit',
          type: 'number',
          title: 'Limit',
          description: 'How many to return',
          deprecated: {reason: 'Use "count"'},
          initialValue: 10,
        }),
      ),
    ).toEqual({
      type: 'number',
      title: 'Limit',
      description: 'How many to return. Deprecated: Use "count".',
      default: 10,
      deprecated: true,
    })
  })

  test('requires fields with an enforced `required` rule', () => {
    expect(
      toSchema(
        defineField({name: 'one', type: 'number', validation: (rule) => rule.required()}),
        defineField({
          name: 'two',
          type: 'number',
          validation: (rule) => [rule.min(1), rule.required()],
        }),
        defineField({name: 'three', type: 'number'}),
        defineField({
          name: 'four',
          type: 'number',
          validation: (rule) => rule.required().warning(),
        }),
      ),
    ).toMatchObject({
      required: ['one', 'two'],
      properties: {four: {description: 'Recommended: provided.'}},
    })
  })

  test('does not require a field that has an initial value', () => {
    const schema = toSchema(
      defineField({
        name: 'fixed',
        type: 'string',
        initialValue: 'a',
        validation: (rule) => rule.required(),
      }),
      defineField({
        name: 'computed',
        type: 'string',
        initialValue: () => 'a',
        validation: (rule) => rule.required(),
      }),
      defineField({
        name: 'empty',
        type: 'string',
        initialValue: '',
        validation: (rule) => rule.required(),
      }),
    )

    expect(schema.required).toEqual(['empty'])
    expect(schema.properties).toEqual({
      fixed: {type: 'string', minLength: 1, default: 'a'},
      computed: {
        type: 'string',
        minLength: 1,
        description: 'The default is worked out during the call. Required if that gives no value.',
      },
      empty: {type: 'string', minLength: 1},
    })
  })

  test.each<[string, CapabilityInputField, Record<string, unknown>]>([
    [
      'string length',
      defineField({name: 'a', type: 'string', validation: (rule) => rule.required().min(3).max(5)}),
      {type: 'string', minLength: 3, maxLength: 5},
    ],
    [
      'exact length',
      defineField({name: 'a', type: 'text', validation: (rule) => rule.length(4)}),
      {type: 'string', minLength: 4, maxLength: 4},
    ],
    [
      'inclusive range',
      defineField({name: 'a', type: 'number', validation: (rule) => rule.integer().min(1).max(9)}),
      {type: 'integer', minimum: 1, maximum: 9},
    ],
    [
      'exclusive range',
      defineField({
        name: 'a',
        type: 'number',
        validation: (rule) => rule.greaterThan(0).lessThan(1),
      }),
      {type: 'number', exclusiveMinimum: 0, exclusiveMaximum: 1},
    ],
    [
      'the strictest of several rules',
      defineField({
        name: 'a',
        type: 'number',
        validation: (rule) => [rule.min(1).max(9), rule.min(2).max(20)],
      }),
      {type: 'number', minimum: 2, maximum: 9},
    ],
    [
      'patterns',
      defineField({
        name: 'a',
        type: 'string',
        validation: (rule) => rule.regex(/^a/).regex(/z$/).regex(/m/, {invert: true}),
      }),
      {type: 'string', pattern: '^a', allOf: [{pattern: 'z$'}], not: {pattern: 'm'}},
    ],
    [
      'list options',
      defineField({name: 'a', type: 'number', options: {list: [1, 2, 2]}}),
      {type: 'number', enum: [1, 2]},
    ],
    [
      'titled list options',
      defineField({
        name: 'a',
        type: 'string',
        options: {
          list: [
            {title: 'Needs work', value: 'draft'},
            {title: 'live', value: 'live'},
          ],
        },
        validation: (rule) => rule.required(),
      }),
      {
        type: 'string',
        minLength: 1,
        enum: ['draft', 'live'],
        description: 'Options: "draft" (Needs work).',
      },
    ],
  ])('translates %s', (_name, field, expected) => {
    expect(toProperty(field)).toEqual(expected)
  })

  test.each<[string, CapabilityInputField, string]>([
    [
      'custom rules',
      defineField({name: 'a', type: 'string', validation: (rule) => rule.custom(() => true)}),
      'Rules: accepted by a custom rule.',
    ],
    [
      'email and casing',
      defineField({name: 'a', type: 'string', validation: (rule) => rule.email().lowercase()}),
      'Rules: an email address; all lowercase.',
    ],
    [
      'pattern flags',
      defineField({name: 'a', type: 'string', validation: (rule) => rule.regex(/^a/i)}),
      'Rules: matching /^a/i.',
    ],
    [
      'patterns that are not valid in unicode mode',
      defineField({
        name: 'a',
        type: 'string',
        validation: (rule) => rule.regex(new RegExp('a\\-b')),
      }),
      'Rules: matching /a\\-b/.',
    ],
    [
      'precision',
      defineField({name: 'a', type: 'number', validation: (rule) => rule.precision(1)}),
      'Rules: at most 1 decimal place.',
    ],
    [
      'date limits',
      defineField({
        name: 'a',
        type: 'date',
        validation: (rule) => rule.min('2026-01-01').max('2026-12-31'),
      }),
      'Rules: at or after 2026-01-01; at or before 2026-12-31.',
    ],
    [
      'references to other fields',
      defineField({
        name: 'a',
        type: 'number',
        validation: (rule) => rule.min(rule.valueOfField('b')),
      }),
      'Rules: at least the value of "b".',
    ],
    [
      'URL options',
      defineField({
        name: 'a',
        type: 'url',
        validation: (rule) => rule.uri({scheme: ['web+app', /^x/], allowRelative: true}),
      }),
      'Rules: an absolute or relative URL with scheme web+app or matching /^x/, without a username or password.',
    ],
    [
      'an empty list',
      defineField({name: 'a', type: 'string', options: {list: []}}),
      'Rules: no value, because the list of options is empty.',
    ],
    [
      'conditional read-only fields',
      defineField({name: 'a', type: 'string', readOnly: () => true}),
      'Read-only in some situations.',
    ],
  ])('describes %s in words', (_name, field, description) => {
    const {type: _type, format: _format, ...rest} = toProperty(field)
    expect(rest).toEqual({description})
  })

  test('presents warnings as recommendations', () => {
    expect(
      toProperty(
        defineField({
          name: 'a',
          type: 'string',
          options: {list: ['x', 'y']},
          validation: (rule) => [rule.required(), rule.max(60).warning()],
        }),
      ),
    ).toEqual({
      type: 'string',
      minLength: 1,
      enum: ['x', 'y'],
      description: 'Recommended: at most 60 characters.',
    })
  })

  test('claims nothing about rules that depend on the validation context', () => {
    const schema = toSchema(
      defineField({
        name: 'a',
        type: 'string',
        options: {list: ['x', {title: 'Why', value: 'y'}]},
        validation: (rule, context) => (context?.parent ? rule.required() : rule),
      }),
    )

    expect(schema.required).toBeUndefined()
    expect(schema.properties.a).toEqual({
      type: 'string',
      description:
        'Options: "x", "y" (Why). Rules depend on the situation and are checked during the call.',
    })
  })

  test('can be serialised without losing anything', () => {
    const schema = toSchema(
      defineField({
        name: 'a',
        type: 'string',
        initialValue: 'x',
        readOnly: true,
        validation: (rule) => rule.required().regex(/x/),
      }),
    )
    expect(schema.properties.a).toMatchObject({readOnly: true})
    expect(JSON.parse(JSON.stringify(schema))).toEqual(schema)
  })

  test('rejects field types without a supported input', () => {
    const tags = {name: 'tags', type: 'array', of: [{type: 'string'}]} as never
    expect(() => toSchema(tags)).toThrow('Unsupported type "array" for input field "tags"')
  })

  test('reports duplicate and invalid field names', () => {
    const field = defineField({name: 'a', type: 'string'})
    expect(() => toSchema(field, field)).toThrow('Found 2 fields with name "a"')
    expect(() => toSchema(defineField({name: '_a', type: 'string'}))).toThrow('Invalid field name')
  })

  test('rejects an initial value of another type', () => {
    expect(() =>
      toSchema(defineField({name: 'day', type: 'date', initialValue: '2026-01-01T00:00:00Z'})),
    ).toThrow('Invalid initial value for input field "day"')
  })
})
