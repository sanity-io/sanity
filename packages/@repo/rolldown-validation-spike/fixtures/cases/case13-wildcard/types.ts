import {defineField, defineType} from 'sanity'

export const wildcardA = defineType({
  name: 'wildcardA',
  type: 'document',
  fields: [defineField({name: 'title', type: 'string', validation: (Rule) => Rule.required()})],
})

export const wildcardB = defineType({
  name: 'wildcardB',
  type: 'document',
  fields: [defineField({name: 'title', type: 'string', validation: (Rule) => Rule.required()})],
})

export const wildcardList = [wildcardB]

export default wildcardA
