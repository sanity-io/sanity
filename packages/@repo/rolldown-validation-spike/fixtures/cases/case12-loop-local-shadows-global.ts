import {defineField, defineType} from 'sanity'

export const case12Schema = defineType({
  name: 'case12Doc',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      validation: (Rule) =>
        Rule.custom((val) => {
          for (const document of [val]) {
            if (!document) return 'Required'
          }
          return document.title ? true : 'Missing title'
        }),
    }),
  ],
})

export default case12Schema
