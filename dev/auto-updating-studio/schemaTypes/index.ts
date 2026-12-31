import {defineType, defineField} from 'sanity'

export const schemaTypes = [
  defineType({
    name: 'note',
    title: 'Note',
    type: 'document',
    fields: [
      defineField({name: 'title', title: 'Title', type: 'string'}),
      defineField({name: 'body', title: 'Body', type: 'text'}),
    ],
  }),
]
