import {SparklesIcon} from '@sanity/icons/Sparkles'
import {defineField, defineType, type Rule} from 'sanity'

export const case10Schema = defineType({
  name: 'case10Doc',
  type: 'document',
  fields: [
    defineField({
      name: 'externalArticle',
      type: 'crossDatasetReference',
      dataset: 'production',
      to: [
        {
          type: 'article',
          preview: {
            select: {title: 'title'},
            prepare({title}) {
              return {title: title || 'External', media: <SparklesIcon />}
            },
          },
        },
      ],
      validation: (Rule: Rule) => Rule.required(),
    }),
  ],
})

export default case10Schema
