import {defineField, defineType} from 'sanity'

export const case11Schema = defineType({
  name: 'case11Doc',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      validation: (Rule) =>
        Rule.custom((val) => (val && globalThis.window.confirm('Proceed?') ? true : 'Rejected')),
    }),
  ],
})

export default case11Schema
