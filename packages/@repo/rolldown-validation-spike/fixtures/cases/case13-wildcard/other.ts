import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'wildcardOther',
  type: 'document',
  fields: [defineField({name: 'title', type: 'string', validation: (Rule) => Rule.required()})],
})
