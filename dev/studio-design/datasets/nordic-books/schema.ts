// Nordic Books, a publisher: the schema of the ds-nordic-books dataset, and of variants-2-0 while
// the studio reads that as a stopgap. Trimmed from the old studio's schemas/books.ts and people.ts
// to the types the seed copies; field names match the stored documents.

import {defineArrayMember, defineField, defineType} from 'sanity'

const language = defineField({name: 'language', type: 'string', readOnly: true, hidden: true})

const referenceFields = [
  defineField({name: 'author', type: 'reference', to: [{type: 'author'}]}),
  defineField({name: 'publisher', type: 'reference', to: [{type: 'publisher'}], weak: true}),
  defineField({name: 'inSeries', type: 'reference', to: [{type: 'series'}]}),
  defineField({
    name: 'relatedBooks',
    type: 'array',
    of: [defineArrayMember({type: 'reference', name: 'related', to: [{type: 'book'}]})],
  }),
]

const bookFields = [
  defineField({name: 'title', type: 'string'}),
  defineField({name: 'subtitle', type: 'string'}),
  defineField({name: 'blurb', type: 'text', rows: 3}),
  defineField({name: 'highlights', type: 'array', of: [{type: 'string'}]}),
  defineField({name: 'promo', type: 'string', description: 'The strip above the book'}),
  defineField({name: 'badge', type: 'string', description: 'A small chip'}),
  defineField({name: 'cta', type: 'string', title: 'Button label'}),
  ...referenceFields,
  language,
]

const preview = {select: {title: 'title', subtitle: 'subtitle'}}

export const nordicBooksTypes = [
  defineType({name: 'book', title: 'Book', type: 'document', fields: bookFields, preview}),
  defineType({
    name: 'bookLive',
    title: 'Book (live edit)',
    type: 'document',
    liveEdit: true,
    fields: bookFields,
    preview,
  }),
  defineType({
    name: 'author',
    title: 'Author',
    type: 'document',
    fields: [
      defineField({name: 'name', type: 'string'}),
      defineField({name: 'bio', type: 'text', rows: 3}),
      defineField({name: 'born', type: 'number'}),
      defineField({name: 'homeTown', type: 'reference', to: [{type: 'place'}], weak: true}),
    ],
    preview: {select: {title: 'name', subtitle: 'bio'}},
  }),
  defineType({
    name: 'publisher',
    title: 'Publisher',
    type: 'document',
    fields: [
      defineField({name: 'name', type: 'string'}),
      defineField({name: 'about', type: 'text', rows: 2}),
      defineField({name: 'headquarters', type: 'reference', to: [{type: 'place'}]}),
      language,
    ],
    preview: {select: {title: 'name', subtitle: 'about'}},
  }),
  defineType({
    name: 'series',
    title: 'Series',
    type: 'document',
    fields: [
      defineField({name: 'title', type: 'string'}),
      defineField({name: 'blurb', type: 'text', rows: 2}),
      language,
    ],
    preview: {select: {title: 'title', subtitle: 'blurb'}},
  }),
  defineType({
    name: 'place',
    title: 'Place',
    type: 'document',
    fields: [
      defineField({name: 'name', type: 'string'}),
      defineField({name: 'country', type: 'string'}),
      language,
    ],
    preview: {select: {title: 'name', subtitle: 'country'}},
  }),
]

/** The types the seed copies, in the order it copies them (references last). */
export const NORDIC_BOOKS_SEED_TYPES = [
  'place',
  'author',
  'publisher',
  'series',
  'book',
  'bookLive',
]
