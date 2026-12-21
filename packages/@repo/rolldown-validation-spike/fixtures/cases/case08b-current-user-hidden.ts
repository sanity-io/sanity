import {defineField, defineType} from 'sanity'

export const case08bSchema = defineType({
  name: 'case08bDoc',
  type: 'document',
  fields: [
    defineField({
      name: 'internalNotes',
      type: 'string',
      hidden: ({currentUser}) => !currentUser?.roles.some((r) => r.name === 'administrator'),
      validation: (Rule, context) => (context?.hidden ? Rule.skip() : Rule.required()),
    }),
  ],
})

export default case08bSchema
