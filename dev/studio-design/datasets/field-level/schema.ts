// The field-level workspace's schema: Nordic Books' book, with the fields the scenario needs to
// show every field state: portable text for variation inside a field, a price that syncs, and a
// legal line the base locks.

import {defineArrayMember, defineField, defineType} from 'sanity'

export const fieldLevelTypes = [
  defineType({
    name: 'book',
    title: 'Book',
    type: 'document',
    fields: [
      defineField({name: 'title', type: 'string'}),
      defineField({name: 'subtitle', type: 'string'}),
      defineField({name: 'blurb', type: 'text', rows: 3}),
      defineField({name: 'body', type: 'array', of: [defineArrayMember({type: 'block'})]}),
      defineField({name: 'highlights', type: 'array', of: [{type: 'string'}]}),
      defineField({name: 'price', type: 'number', description: 'In kroner'}),
      defineField({name: 'promo', type: 'string', description: 'The strip above the book'}),
      defineField({name: 'badge', type: 'string', description: 'A small chip'}),
      defineField({name: 'cta', type: 'string', title: 'Button label'}),
      defineField({name: 'legal', type: 'string', title: 'Legal line'}),
    ],
    preview: {select: {title: 'title', subtitle: 'subtitle'}},
  }),
]
