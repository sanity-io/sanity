import {CogIcon} from '@sanity/icons/Cog'
import {defineField, defineType} from 'sanity'

import {SeoScoreWidget} from '../components/SeoScoreWidget'
import {validateNoForbiddenTerms} from '../helpers/pureValidationHelpers'

export const seoType = defineType({
  name: 'seo',
  title: 'SEO Settings',
  type: 'object',
  icon: CogIcon,
  components: {
    input: SeoScoreWidget,
  },
  fields: [
    defineField({
      name: 'metaTitle',
      title: 'Meta Title',
      type: 'string',
      validation: (rule) => [rule.max(60), rule.custom((val) => validateNoForbiddenTerms(val))],
    }),
    defineField({
      name: 'metaDescription',
      title: 'Meta Description',
      type: 'text',
      validation: (rule) => rule.max(160),
    }),
  ],
})
