import {defineField} from '@sanity/types'
import {describe, expectTypeOf, test} from 'vitest'

import {type PluginOptions} from '../../config/types'
import {defineCapability} from '../defineCapability'
import {requiredField} from '../input/requiredField'
import {type useCapability} from '../surfaces/useCapability'
import {type CapabilityDocumentSnapshot, type CapabilityTargetDocument} from '../types'

const requestReview = defineCapability({
  name: 'request_review',
  title: 'Request review',
  description: 'Requests a review.',
  target: 'document',
  documentTypes: ['article'],
  input: [
    defineField({name: 'reviewer', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'note', type: 'text', title: 'Note', rows: 3}),
    defineField({name: 'priority', type: 'number', initialValue: 1}),
    defineField({name: 'urgent', type: 'boolean', initialValue: false}),
    requiredField(defineField({name: 'day', type: 'date'})),
    defineField({name: 'deadline', type: 'datetime', options: {timeStep: 15}}),
    defineField({
      name: 'link',
      type: 'url',
      validation: (rule) => rule.uri({scheme: ['https']}),
    }),
  ],
  check: ({input, document}) => {
    expectTypeOf(input).branded.toEqualTypeOf<{
      reviewer?: string
      note?: string
      priority?: number
      urgent?: boolean
      day?: string
      deadline?: string
      link?: string
    }>()
    expectTypeOf(document).toEqualTypeOf<CapabilityDocumentSnapshot>()
    return {available: true}
  },
  run: ({input, document}) => {
    expectTypeOf(input.reviewer).toEqualTypeOf<string | undefined>()
    expectTypeOf(input.priority).toEqualTypeOf<number | undefined>()
    expectTypeOf(input.urgent).toEqualTypeOf<boolean | undefined>()
    expectTypeOf(input.day).toEqualTypeOf<string>()
    expectTypeOf(document).toEqualTypeOf<CapabilityTargetDocument>()
    expectTypeOf(input).not.toHaveProperty('unknown')
    return {reviewer: input.reviewer}
  },
  surfaces: {
    agent: {
      check: ({input}) => {
        expectTypeOf(input.deadline).toEqualTypeOf<string | undefined>()
        return {available: true}
      },
    },
  },
})

const listArticles = defineCapability({
  name: 'list_articles',
  title: 'List articles',
  description: 'Lists articles.',
  target: 'studio',
  run: async ({input, document}) => {
    expectTypeOf(input).branded.toEqualTypeOf<{}>()
    expectTypeOf(document).toEqualTypeOf<undefined>()
    return ['a']
  },
})

describe('defineCapability', () => {
  test('infers the result', () => {
    expectTypeOf(requestReview.run).returns.toEqualTypeOf<
      Promise<{reviewer: string | undefined}> | {reviewer: string | undefined}
    >()
    expectTypeOf(listArticles.run).returns.toEqualTypeOf<Promise<string[]> | string[]>()
  })

  test('infers the input when `run` comes before `input`', () => {
    defineCapability({
      name: 'set_limit',
      title: 'Set limit',
      description: 'Sets the limit.',
      target: 'studio',
      run: ({input}) => expectTypeOf(input).branded.toEqualTypeOf<{limit?: number}>(),
      input: [defineField({name: 'limit', type: 'number'})],
    })
  })

  test('asks a component for input only when a field is required', () => {
    type Run<TCapability extends typeof requestReview | typeof listArticles> = ReturnType<
      typeof useCapability<TCapability['input'], 'studio', Awaited<ReturnType<TCapability['run']>>>
    >['run']

    expectTypeOf<Run<typeof requestReview>>().toBeCallableWith({day: '2026-12-30'})
    expectTypeOf<[]>().not.toExtend<Parameters<Run<typeof requestReview>>>()
    expectTypeOf<[]>().toExtend<Parameters<Run<typeof listArticles>>>()
  })

  test('rejects field types without a supported input', () => {
    defineCapability({
      name: 'tag',
      title: 'Tag',
      description: 'Adds tags.',
      target: 'studio',
      // @ts-expect-error -- arrays are not supported
      input: [defineField({name: 'tags', type: 'array', of: [{type: 'string'}]})],
      run: () => null,
    })
  })

  test('rejects document types on a capability for the studio', () => {
    defineCapability({
      name: 'list_all',
      title: 'List',
      description: 'Lists documents.',
      target: 'studio',
      // @ts-expect-error -- only for the target `document`
      documentTypes: ['article'],
      run: () => null,
    })
  })

  test('a config accepts capabilities with different inputs', () => {
    expectTypeOf([requestReview, listArticles]).toExtend<
      NonNullable<PluginOptions['capabilities']>
    >()
  })
})
