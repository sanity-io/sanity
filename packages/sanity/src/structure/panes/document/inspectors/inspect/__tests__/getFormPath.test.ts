import {defineArrayMember, defineField, defineType} from '@sanity/types'
import {describe, expect, test} from 'vitest'

import {createSchema} from '../../../../../../core/schema/createSchema'
import {getFormPath} from '../getFormPath'

const schema = createSchema({
  name: 'default',
  types: [
    defineType({
      name: 'review',
      type: 'object',
      fields: [defineField({name: 'title', type: 'string'})],
    }),
    defineType({
      name: 'book',
      type: 'document',
      fields: [
        defineField({name: 'title', type: 'string'}),
        defineField({
          name: 'meta',
          type: 'object',
          fields: [defineField({name: 'subtitle', type: 'string'})],
        }),
        defineField({name: 'reviews', type: 'array', of: [defineArrayMember({type: 'review'})]}),
        defineField({name: 'tags', type: 'array', of: [defineArrayMember({type: 'string'})]}),
      ],
    }),
  ],
})

const bookType = schema.get('book')

const book = {
  _id: 'book-1',
  _type: 'book',
  title: 'The inspector demo',
  meta: {subtitle: 'A subtitle', notInTheSchema: true},
  reviews: [{_key: 'review-1', _type: 'review', title: 'A great read'}],
  tags: ['fiction', 'demo'],
  legacy: 'A field the schema no longer has',
}

describe('getFormPath', () => {
  test('returns the path of a field', () => {
    expect(getFormPath(bookType, book, 'title')).toEqual(['title'])
    expect(getFormPath(bookType, book, 'meta')).toEqual(['meta'])
    expect(getFormPath(bookType, book, 'meta.subtitle')).toEqual(['meta', 'subtitle'])
  })

  test('addresses an array item by its key, and a primitive item by its index', () => {
    expect(getFormPath(bookType, book, 'reviews')).toEqual(['reviews'])
    expect(getFormPath(bookType, book, 'reviews.0')).toEqual(['reviews', {_key: 'review-1'}])
    expect(getFormPath(bookType, book, 'reviews.0.title')).toEqual([
      'reviews',
      {_key: 'review-1'},
      'title',
    ])
    expect(getFormPath(bookType, book, 'tags.1')).toEqual(['tags', 1])
  })

  test('returns nothing for what the form has no field for', () => {
    expect(getFormPath(bookType, book, '')).toBeUndefined()
    expect(getFormPath(bookType, book, '_id')).toBeUndefined()
    expect(getFormPath(bookType, book, 'legacy')).toBeUndefined()
    expect(getFormPath(bookType, book, 'meta.notInTheSchema')).toBeUndefined()
    expect(getFormPath(bookType, book, 'reviews.0._key')).toBeUndefined()
    expect(getFormPath(bookType, book, 'reviews.0._type')).toBeUndefined()
    expect(getFormPath(bookType, book, 'reviews.3')).toBeUndefined()
    expect(getFormPath(undefined, book, 'title')).toBeUndefined()
  })
})
