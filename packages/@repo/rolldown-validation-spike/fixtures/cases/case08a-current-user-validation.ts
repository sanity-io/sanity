import {defineField, defineType} from 'sanity'

export const case08aSchema = defineType({
  name: 'case08aDoc',
  type: 'document',
  fields: [
    defineField({
      name: 'approvedBy',
      type: 'string',
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const isAdmin = context.currentUser?.roles.some((r) => r.name === 'administrator')
          if (!isAdmin && value === 'override') {
            return 'Only administrators may set override'
          }
          return true
        }),
    }),
  ],
})

export default case08aSchema
