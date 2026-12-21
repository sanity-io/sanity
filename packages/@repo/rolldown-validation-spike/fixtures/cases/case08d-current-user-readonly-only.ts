import {defineField, defineType} from 'sanity'

// Control case: `currentUser` is ONLY inside `readOnly`, which AST pruning strips completely.
export const case08dSchema = defineType({
  name: 'case08dDoc',
  type: 'document',
  fields: [
    defineField({
      name: 'auditTag',
      type: 'string',
      readOnly: ({currentUser}) => !currentUser?.roles.some((r) => r.name === 'administrator'),
      validation: (Rule) => Rule.required().min(2),
    }),
  ],
})

export default case08dSchema
