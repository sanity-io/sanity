import {defineField, defineType} from '@sanity/types'
import {describe, expect, it} from 'vitest'

import {createSchema} from '../../../core/schema/createSchema'
import {getDefaultOrdering} from '../documentTypeListItems'
import {DEFAULT_SELECTED_ORDERING_OPTION} from '../Sort'

const schema = createSchema({
  name: 'default-ordering',
  types: [
    defineType({
      name: 'book',
      type: 'document',
      fields: [defineField({name: 'title', type: 'string'})],
      orderings: [
        {title: 'Title', name: 'titleAsc', by: [{field: 'title', direction: 'asc'}]},
        {title: 'Title, descending', name: 'titleDesc', by: [{field: 'title', direction: 'desc'}]},
      ],
    }),
    defineType({
      name: 'note',
      type: 'document',
      fields: [defineField({name: 'body', type: 'string'})],
    }),
  ],
})

describe('getDefaultOrdering', () => {
  it("uses the type's first schema ordering, so the list keeps a stable order", () => {
    expect(getDefaultOrdering(schema.get('book')!).by).toEqual([{field: 'title', direction: 'asc'}])
  })

  it('sorts by the title field the schema guesses an ordering from', () => {
    const guessed = createSchema({
      name: 'guessed',
      types: [
        defineType({
          name: 'author',
          type: 'document',
          fields: [defineField({name: 'name', type: 'string'})],
        }),
      ],
    })
    expect(getDefaultOrdering(guessed.get('author')!).by).toEqual([
      {field: 'name', direction: 'asc'},
    ])
  })

  it('keeps last edited for a type without a title-like field', () => {
    expect(getDefaultOrdering(schema.get('note')!)).toBe(DEFAULT_SELECTED_ORDERING_OPTION)
  })
})
