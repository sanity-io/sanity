import {defineField, defineType} from 'sanity'

export const categoryType = defineType({
  name: 'category',
  title: 'Category',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Category Title',
      type: 'string',
      validation: (rule) => rule.required().min(2).max(50),
    }),
    defineField({
      name: 'tier',
      title: 'Tier',
      type: 'string',
      options: {
        list: ['core', 'topic', 'archive'],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'minPriority',
      title: 'Minimum Priority',
      type: 'number',
      validation: (rule) => rule.min(0),
    }),
    defineField({
      name: 'maxPriority',
      title: 'Maximum Priority',
      type: 'number',
      validation: (rule) => rule.min(rule.valueOfField('minPriority')),
    }),
  ],
})
