import {
  type ArraySchemaType,
  defineField,
  defineType,
  isArraySchemaType,
  type ObjectSchemaType,
} from '@sanity/types'
import {describe, expect, it} from 'vitest'

import {createSchema} from '../../schema/createSchema'
import {type Diff} from '../types'
import {getArrayDiffItemType} from './helpers'

const schema = createSchema({
  name: 'default',
  types: [
    defineType({
      name: 'author',
      type: 'object',
      fields: [defineField({name: 'name', type: 'string'})],
    }),
    defineType({
      name: 'editor',
      type: 'object',
      fields: [defineField({name: 'name', type: 'string'})],
    }),
    defineType({
      name: 'catalogCode',
      type: 'string',
    }),
    defineType({
      name: 'article',
      type: 'document',
      fields: [
        defineField({
          name: 'authors',
          type: 'array',
          of: [{type: 'author'}],
        }),
        defineField({
          name: 'contributors',
          type: 'array',
          of: [{type: 'author'}, {type: 'editor'}],
        }),
        defineField({
          name: 'tags',
          type: 'array',
          of: [{type: 'string'}],
        }),
        defineField({
          name: 'mixedPrimitives',
          type: 'array',
          of: [{type: 'string'}, {type: 'number'}, {type: 'boolean'}],
        }),
        defineField({
          name: 'codes',
          type: 'array',
          of: [{type: 'catalogCode'}],
        }),
      ],
    }),
  ],
})

const compiledArticle = schema.get('article')
if (!compiledArticle || compiledArticle.jsonType !== 'object') {
  throw new Error('Expected the compiled article document type')
}

function getArrayField(fieldName: string): ArraySchemaType {
  const field = (compiledArticle as ObjectSchemaType).fields.find(
    (member) => member.name === fieldName,
  )
  if (!field || !isArraySchemaType(field.type)) {
    throw new Error(`Expected array field ${fieldName}`)
  }
  return field.type
}

const authors = getArrayField('authors')
const contributors = getArrayField('contributors')
const tags = getArrayField('tags')
const mixedPrimitives = getArrayField('mixedPrimitives')
const codes = getArrayField('codes')

function itemDiff(action: Diff['action'], fromValue: unknown, toValue: unknown): Diff {
  return {
    type: 'object',
    action,
    isChanged: action !== 'unchanged',
    fromValue,
    toValue,
    annotation: null,
    fields: {},
  } as Diff
}

describe('getArrayDiffItemType', () => {
  it('returns only toType for an added item', () => {
    const result = getArrayDiffItemType(
      itemDiff('added', undefined, {_type: 'author', name: 'Ada'}),
      authors,
    )

    expect(result).toEqual({toType: expect.objectContaining({name: 'author'})})
    expect(result).not.toHaveProperty('fromType')
  })

  it('returns only fromType for a removed item', () => {
    const result = getArrayDiffItemType(
      itemDiff('removed', {_type: 'author', name: 'Ada'}, undefined),
      authors,
    )

    expect(result).toEqual({fromType: expect.objectContaining({name: 'author'})})
    expect(result).not.toHaveProperty('toType')
  })

  it('returns both member types when a polymorphic item changes type', () => {
    const result = getArrayDiffItemType(
      itemDiff('changed', {_type: 'author', name: 'Ada'}, {_type: 'editor', name: 'Bea'}),
      contributors,
    )

    expect(result.fromType).toEqual(expect.objectContaining({name: 'author'}))
    expect(result.toType).toEqual(expect.objectContaining({name: 'editor'}))
  })

  it('returns only toType for an unchanged item', () => {
    const value = {_type: 'author', name: 'Ada'}
    const result = getArrayDiffItemType(itemDiff('unchanged', value, value), authors)

    expect(result).toEqual({toType: expect.objectContaining({name: 'author'})})
    expect(result).not.toHaveProperty('fromType')
  })

  it('resolves a primitive by its javascript type name', () => {
    expect(getArrayDiffItemType(itemDiff('added', undefined, 'news'), tags).toType?.name).toBe(
      'string',
    )
    expect(
      getArrayDiffItemType(itemDiff('added', undefined, 3), mixedPrimitives).toType?.name,
    ).toBe('number')
    expect(
      getArrayDiffItemType(itemDiff('added', undefined, true), mixedPrimitives).toType?.name,
    ).toBe('boolean')
  })

  it('falls back to the only of-type when the item type is missing or unknown', () => {
    expect(getArrayDiffItemType(itemDiff('added', undefined, {}), authors).toType?.name).toBe(
      'author',
    )
    expect(
      getArrayDiffItemType(itemDiff('added', undefined, {_type: 'reviewer'}), authors).toType?.name,
    ).toBe('author')
    expect(getArrayDiffItemType(itemDiff('added', undefined, 'SKU-1'), codes).toType?.name).toBe(
      'catalogCode',
    )
  })

  it('does not guess a member when a polymorphic item has no matching type', () => {
    expect(
      getArrayDiffItemType(itemDiff('added', undefined, {}), contributors).toType,
    ).toBeUndefined()
    expect(
      getArrayDiffItemType(itemDiff('added', undefined, {_type: 'reviewer'}), contributors).toType,
    ).toBeUndefined()
    expect(
      getArrayDiffItemType(itemDiff('added', undefined, null), contributors).toType,
    ).toBeUndefined()
    expect(
      getArrayDiffItemType(
        itemDiff('changed', {_type: 'ghost'}, {_type: 'author', name: 'Ada'}),
        contributors,
      ),
    ).toEqual({
      fromType: undefined,
      toType: expect.objectContaining({name: 'author'}),
    })
  })
})
