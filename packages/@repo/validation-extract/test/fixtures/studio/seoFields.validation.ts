import {defineValidationModule} from '../../../src/runtime'

export const seoFieldsValidation = defineValidationModule({
  type: 'seoFields',
  fields: {
    metaTitle: (Rule) =>
      Rule.all([
        Rule.required().error('SEO metaTitle is required'),
        Rule.min(10).warning('SEO metaTitle under 10 chars may underperform'),
        Rule.max(70).error('SEO metaTitle must be <= 70 characters'),
      ]),
    canonicalUrl: (Rule) =>
      Rule.uri({
        scheme: ['https', 'http'],
        allowRelative: false,
      }),
    noindex: (Rule) =>
      Rule.custom((val) => (val === true ? 'Hidden from search indexing' : true)).info(),
  },
})
