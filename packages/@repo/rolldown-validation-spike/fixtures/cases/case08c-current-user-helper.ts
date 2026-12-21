import {type ConditionalPropertyCallbackContext, defineField, defineType} from 'sanity'

function isNotAdmin(ctx: ConditionalPropertyCallbackContext): boolean {
  return !ctx.currentUser?.roles.some((r) => r.name === 'administrator')
}

export const case08cSchema = defineType({
  name: 'case08cDoc',
  type: 'document',
  fields: [
    defineField({
      name: 'internalCode',
      type: 'string',
      hidden: isNotAdmin,
      validation: (Rule) => Rule.required(),
    }),
  ],
})

export default case08cSchema
