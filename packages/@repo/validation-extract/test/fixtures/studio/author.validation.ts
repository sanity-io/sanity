import {defineValidationModule} from '../../../src/runtime'
import {isSlugUniqueInDataset, SLUG_REGEX} from './shared/validators'

export const authorValidation = defineValidationModule({
  type: 'author',
  fields: {
    name: (Rule) => Rule.required().min(2).max(60),
    email: (Rule) => Rule.required().email(),
    slug: {
      validation: (Rule) =>
        Rule.required().custom((val) => {
          const current = (val as {current?: string} | undefined)?.current
          if (!current) return 'Author slug is required'
          return SLUG_REGEX.test(current) ? true : 'Slug must be lowercase kebab-case'
        }),
      isUnique: isSlugUniqueInDataset,
    },
    role: (Rule) => Rule.required(),
    verified: (Rule) =>
      Rule.custom((val) => (val === false ? 'Author is marked unverified' : true)).info(),
  },
})
