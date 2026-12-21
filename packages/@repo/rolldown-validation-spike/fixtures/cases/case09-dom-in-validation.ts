import {defineField, defineType} from 'sanity'

export const case09Schema = defineType({
  name: 'case09Doc',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      validation: (Rule) =>
        Rule.custom((val) => {
          if (val === 'confirm-me' && !window.confirm('Proceed with suspicious value?')) {
            return 'Cancelled by user confirmation'
          }
          return true
        }),
    }),
  ],
})

export default case09Schema
