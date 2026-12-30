import {type CurrentUser, defineField, type ValidationContext} from '@sanity/types'
import {afterEach, beforeAll, describe, expect, test, vi} from 'vitest'

import {getMockWorkspace} from '../../../../../test/testUtils/getMockWorkspaceFromConfig'
import {type Workspace} from '../../../config/types'
import {RESOLVE_INITIAL_VALUE_TIMEOUT_MS} from '../../../templates/resolve'
import {defineCapability} from '../../defineCapability'
import {type CapabilityInputField, type WebMcpRuntime} from '../../types'
import {createInputSchema} from '../createInputSchema'
import {requiredField} from '../requiredField'
import {validateInput} from '../validateInput'

const base = {
  title: 'Title',
  description: 'Description',
  target: 'studio',
  run: () => null,
} as const

const context: {workspace?: Workspace} = {}

const validate = (
  fields: CapabilityInputField[],
  input: unknown,
  options?: {signal?: AbortSignal},
) => {
  const {input: definedFields} = defineCapability({...base, name: 'example', input: fields})
  const runtime = {getStudioState: () => ({workspace: context.workspace})} as WebMcpRuntime
  return validateInput(runtime, definedFields, input as Record<string, unknown>, options)
}

const invalid = (field: string, message: string) => ({isValid: false, issues: [{field, message}]})

const reviewer = defineField({
  name: 'reviewer',
  type: 'string',
  validation: (rule) => rule.required(),
})
const note = defineField({name: 'note', type: 'text'})

beforeAll(async () => {
  context.workspace = await getMockWorkspace()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('validateInput', () => {
  test('returns valid input of every type unchanged', async () => {
    const input = {
      string: 'a',
      text: 'a\nb',
      number: 0,
      boolean: false,
      date: '2028-02-29',
      datetime: '2026-03-31T09:30:00.123+02:00',
      url: 'https://example.com/path',
    }
    const fields = [
      defineField({name: 'string', type: 'string'}),
      defineField({name: 'text', type: 'text'}),
      defineField({name: 'number', type: 'number', validation: (rule) => rule.required()}),
      defineField({name: 'boolean', type: 'boolean', validation: (rule) => rule.required()}),
      defineField({name: 'date', type: 'date'}),
      defineField({name: 'datetime', type: 'datetime'}),
      defineField({name: 'url', type: 'url'}),
    ]

    await expect(validate(fields, input)).resolves.toEqual({isValid: true, input})
  })

  test('accepts no input when nothing is required', async () => {
    await expect(validate([], {})).resolves.toEqual({isValid: true, input: {}})
    await expect(validate([note], {note: undefined})).resolves.toEqual({isValid: true, input: {}})
  })

  test('names a missing required field and says what to provide', async () => {
    await expect(validate([reviewer, note], {note: 'a'})).resolves.toEqual(
      invalid('reviewer', 'Required. Provide a string.'),
    )
    await expect(validate([reviewer], {reviewer: ''})).resolves.toEqual(
      invalid('reviewer', 'Required. Provide a string.'),
    )
  })

  test('rejects unknown fields and lists the known ones', async () => {
    await expect(validate([reviewer, note], {reviwer: 'a', reviewer: 'b'})).resolves.toEqual(
      invalid('reviwer', 'Unknown field. Remove it. Use only "reviewer", "note".'),
    )
    await expect(validate([], {a: 1})).resolves.toEqual(
      invalid('a', 'Unknown field. Remove it. There are no input fields.'),
    )
    await expect(
      validate([note], JSON.parse('{"__proto__": {"note": "a"}}')),
    ).resolves.toMatchObject({isValid: false, issues: [{field: '__proto__'}]})
  })

  test('rejects null instead of treating it as left out', async () => {
    await expect(validate([note], {note: null})).resolves.toEqual(
      invalid(
        'note',
        'Must not be null. Leave "note" out if there is no value, or provide a string.',
      ),
    )
    await expect(validate([reviewer], {reviewer: null})).resolves.toEqual(
      invalid('reviewer', 'Must not be null. Provide a string.'),
    )
  })

  test.each<[CapabilityInputField, unknown, string]>([
    [note, 5, 'Must be a string, but the value is of type number.'],
    [note, ['a'], 'Must be a string, but the value is of type array.'],
    [
      defineField({name: 'a', type: 'number'}),
      '5',
      'Must be a number, but the value is of type string.',
    ],
    [defineField({name: 'a', type: 'number'}), Number.NaN, 'Must be a number.'],
    [
      defineField({name: 'a', type: 'boolean'}),
      'true',
      'Must be true or false, but the value is of type string.',
    ],
    ...['2026-02-30', '2026', '2026-01-01T00:00:00Z', ''].map(
      (value): [CapabilityInputField, unknown, string] => [
        defineField({name: 'a', type: 'date'}),
        value,
        'Must be an existing date written as YYYY-MM-DD, such as "2026-03-31".',
      ],
    ),
    ...['2026-01-01', '2026-01-01T10:00:00', '2026-02-30T10:00:00Z', '2026-01-01T25:00:00Z'].map(
      (value): [CapabilityInputField, unknown, string] => [
        defineField({name: 'a', type: 'datetime'}),
        value,
        'Must be an existing date and time with a time zone, such as "2026-03-31T09:30:00Z".',
      ],
    ),
  ])('does not convert values of another type: %#', async (field, value, message) => {
    await expect(validate([field], {[field.name]: value})).resolves.toEqual(
      invalid(field.name, message),
    )
  })

  test.each([null, undefined, 'a', ['a']])(
    'rejects input that is not an object: %s',
    async (input) => {
      await expect(validate([note], input)).resolves.toEqual(
        invalid('', 'The input must be an object with a key per field.'),
      )
    },
  )

  test.each<[string, CapabilityInputField, unknown, string]>([
    [
      'list options',
      defineField({name: 'a', type: 'string', options: {list: ['x', {title: 'Y', value: 'y'}]}}),
      'z',
      'Value "z" did not match any allowed values. Expected: one of "x", "y".',
    ],
    [
      'patterns',
      defineField({name: 'a', type: 'string', validation: (rule) => rule.regex(/^a/, 'starts')}),
      'b',
      'Does not match "starts"-pattern. Expected: matching /^a/.',
    ],
    [
      'URL schemes',
      defineField({name: 'a', type: 'url'}),
      'ftp://example.com',
      'Does not match allowed protocols/schemes. Expected: an absolute URL with scheme http or https, without a username or password.',
    ],
    [
      'number limits',
      defineField({name: 'a', type: 'number', validation: (rule) => rule.max(3)}),
      4,
      'Must be lower than or equal to 3.',
    ],
    [
      'date limits',
      defineField({name: 'a', type: 'date', validation: (rule) => rule.min('2026-02-01')}),
      '2026-01-31',
      'Must be at or after 2026-02-01.',
    ],
    [
      'messages written by the developer',
      defineField({
        name: 'a',
        type: 'string',
        options: {list: ['x']},
        validation: (rule) => rule.error('Pick a status!'),
      }),
      'y',
      'Pick a status! Expected: one of "x".',
    ],
  ])('enforces %s', async (_name, field, value, message) => {
    await expect(validate([field], {a: value})).resolves.toEqual(invalid('a', message))
  })

  test.each([
    defineField({name: 'a', type: 'string', validation: (rule) => rule.min(3)}),
    defineField({name: 'a', type: 'string', validation: (rule) => rule.email()}),
    defineField({name: 'a', type: 'url'}),
  ])('rejects an empty string where the schema does: %#', async (field) => {
    await expect(validate([field], {a: ''})).resolves.toMatchObject({
      isValid: false,
      issues: [{field: 'a', message: expect.stringContaining('Must not be empty. Leave "a" out')}],
    })
  })

  test('keeps an empty string where nothing forbids it', async () => {
    await expect(validate([note], {note: ''})).resolves.toEqual({isValid: true, input: {note: ''}})
  })

  test('ignores warnings', async () => {
    const field = defineField({
      name: 'a',
      type: 'string',
      validation: (rule) => [rule.max(1).warning(), rule.custom(() => 'Hm').info()],
    })
    await expect(validate([field], {a: 'long'})).resolves.toMatchObject({isValid: true})
  })

  test('reports every field that breaks a rule', async () => {
    const count = defineField({name: 'count', type: 'number', validation: (rule) => rule.min(1)})
    await expect(validate([reviewer, count], {count: 0})).resolves.toMatchObject({
      isValid: false,
      issues: [{field: 'reviewer'}, {field: 'count'}],
    })
  })

  test('gives custom rules the workspace and the other fields', async () => {
    const received: ValidationContext[] = []
    const field = defineField({
      name: 'a',
      type: 'string',
      validation: (rule) =>
        rule.custom(async (_value, ruleContext) => {
          received.push(ruleContext)
          return 'Already taken'
        }),
    })

    await expect(validate([field, note], {a: 'x', note: 'y'})).resolves.toEqual(
      invalid('a', 'Already taken.'),
    )
    expect(received).toHaveLength(1)
    expect(received[0].parent).toEqual({a: 'x', note: 'y'})
    expect(received[0].schema).toBe(context.workspace?.schema)
    expect(received[0].currentUser).toBe(context.workspace?.currentUser)
  })

  test('evaluates rules that depend on the context', async () => {
    const field = defineField({
      name: 'a',
      type: 'string',
      options: {list: ['x']},
      validation: (rule, ruleContext) =>
        (ruleContext?.parent as {note?: string} | undefined)?.note ? rule.required() : rule,
    })

    await expect(validate([field, note], {})).resolves.toMatchObject({isValid: true})
    await expect(validate([field, note], {note: 'y'})).resolves.toEqual(
      invalid('a', 'Required. Provide a string.'),
    )
    await expect(validate([field, note], {a: 'z'})).resolves.toEqual(
      invalid('a', 'Value "z" did not match any allowed values. Options: "x".'),
    )
  })

  test('blocks the call when a rule throws', async () => {
    const field = defineField({
      name: 'a',
      type: 'string',
      validation: (rule) =>
        rule.custom(() => {
          throw new Error('Offline')
        }),
    })

    await expect(validate([field], {a: 'x'})).resolves.toEqual(
      invalid(
        'a',
        'a: Exception occurred while validating value: Offline. The rule itself failed, so another value may not help.',
      ),
    )
  })

  test('fills in initial values for fields that were left out', async () => {
    const resolver = vi.fn((_params: unknown, {currentUser}: {currentUser: CurrentUser | null}) =>
      Promise.resolve(currentUser?.id ?? ''),
    )
    const fields = [
      defineField({
        name: 'limit',
        type: 'number',
        initialValue: 10,
        validation: (rule) => rule.required(),
      }),
      defineField({name: 'author', type: 'string', initialValue: resolver}),
      defineField({name: 'empty', type: 'string', initialValue: ''}),
    ]

    await expect(validate(fields, {})).resolves.toEqual({
      isValid: true,
      input: {limit: 10, author: 'doug'},
    })
    resolver.mockClear()
    await expect(validate(fields, {limit: 0, author: 'a'})).resolves.toEqual({
      isValid: true,
      input: {limit: 0, author: 'a'},
    })
    expect(resolver).not.toHaveBeenCalled()
  })

  test('asks for a value when an initial value cannot be used', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const failing = defineField({
      name: 'a',
      type: 'string',
      initialValue: () => Promise.reject<string>(new Error('Offline')),
    })
    const wrongType = defineField({name: 'a', type: 'date', initialValue: () => 'tomorrow'})

    await expect(validate([failing], {})).resolves.toEqual(
      invalid('a', 'The default could not be worked out. Provide a string.'),
    )
    await expect(validate([wrongType], {})).resolves.toMatchObject({isValid: false})
    expect(logged).toHaveBeenCalledTimes(2)
  })

  test('does not let a caller set a read-only field', async () => {
    const fixed = defineField({name: 'a', type: 'string', readOnly: true, initialValue: 'x'})
    const conditional = defineField({
      name: 'a',
      type: 'string',
      readOnly: ({parent}) => Boolean(parent?.note),
    })
    const issue = invalid('a', 'Read-only. Leave "a" out.')

    await expect(validate([fixed], {a: 'y'})).resolves.toEqual(issue)
    await expect(validate([fixed], {})).resolves.toEqual({isValid: true, input: {a: 'x'}})
    await expect(validate([conditional, note], {a: 'y', note: 'z'})).resolves.toEqual(issue)
    await expect(validate([conditional, note], {a: 'y'})).resolves.toMatchObject({isValid: true})
  })

  test('stops waiting for an initial value that never arrives', async () => {
    vi.useFakeTimers()
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const field = defineField({
      name: 'a',
      type: 'string',
      initialValue: () => new Promise<string>(() => undefined),
    })

    const result = validate([field], {})
    await vi.advanceTimersByTimeAsync(RESOLVE_INITIAL_VALUE_TIMEOUT_MS)
    await expect(result).resolves.toEqual(
      invalid('a', 'The default could not be worked out. Provide a string.'),
    )
  })

  test('stops waiting for an initial value when the call is aborted', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const controller = new AbortController()
    const field = defineField({
      name: 'a',
      type: 'string',
      initialValue: () => {
        setTimeout(() => controller.abort(new Error('Cancelled')))
        return new Promise<string>(() => undefined)
      },
    })

    await expect(validate([field], {}, {signal: controller.signal})).rejects.toThrow('Cancelled')
    expect(logged).not.toHaveBeenCalled()
  })

  test('blocks the call when a condition of the field throws', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const fail = () => {
      throw new Error('Broken')
    }
    const readOnly = defineField({name: 'a', type: 'string', readOnly: fail})
    const rules = defineField({
      name: 'a',
      type: 'string',
      validation: (rule, ruleContext) => (ruleContext ? fail() : rule),
    })

    await expect(validate([readOnly], {a: 'x'})).resolves.toEqual(
      invalid('a', 'Could not check whether this field is read-only. Leave "a" out.'),
    )
    await expect(validate([rules], {a: 'x'})).resolves.toEqual(
      invalid('', 'The rules could not be checked, so another value may not help.'),
    )
    expect(logged).toHaveBeenCalledTimes(2)
  })

  test.each<[string, CapabilityInputField]>([
    ['no rules', defineField({name: 'a', type: 'string'})],
    ['a list', defineField({name: 'a', type: 'string', options: {list: ['x', 'abc']}})],
    ['a rule', defineField({name: 'a', type: 'string', validation: (rule) => rule.max(2)})],
    [
      'rules that read the context',
      defineField({
        name: 'a',
        type: 'string',
        validation: (rule, ruleContext) => (ruleContext ? rule.max(2) : rule),
      }),
    ],
    ['several rules', defineField({name: 'a', type: 'string', validation: (r) => [r.max(2)]})],
  ])('requires a `requiredField` with %s', async (_label, field) => {
    const required = requiredField(field)

    expect(createInputSchema([required]).required).toEqual(['a'])
    await expect(validate([required], {a: 'x'})).resolves.toMatchObject({isValid: true})
    await expect(validate([required], {})).resolves.toMatchObject({
      isValid: false,
      issues: [{field: 'a'}],
    })
    await expect(validate([required], {a: 'long'})).resolves.toMatchObject(
      field.validation || field.options
        ? {isValid: false, issues: [{field: 'a'}]}
        : {isValid: true},
    )
  })

  test('requires a `requiredField` whose own rules only warn', async () => {
    const field = defineField({name: 'a', type: 'string', validation: (r) => r.max(2).warning()})

    await expect(validate([requiredField(field)], {})).resolves.toMatchObject({isValid: false})
    await expect(validate([requiredField(field)], {a: 'long'})).resolves.toMatchObject({
      isValid: true,
    })
  })

  test('stops when the call is aborted', async () => {
    const controller = new AbortController()
    const field = defineField({
      name: 'a',
      type: 'string',
      validation: (rule) =>
        rule.custom(() => {
          controller.abort(new Error('Cancelled'))
          return new Promise<true>(() => undefined)
        }),
    })

    await expect(validate([field], {a: 'x'}, {signal: controller.signal})).rejects.toThrow(
      'Cancelled',
    )
    await expect(validate([field], {}, {signal: controller.signal})).rejects.toThrow('Cancelled')
  })
})
