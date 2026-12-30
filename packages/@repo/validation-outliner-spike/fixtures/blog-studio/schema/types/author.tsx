import {UserIcon} from '@sanity/icons/User'
import {Text} from '@sanity/ui'
import {defineField, defineType, type StringRule} from 'sanity'

import {ArticleTitleInput} from '../components/ArticleTitleInput'
import {HANDLE_RE, validateNoForbiddenTerms} from '../helpers/pureValidationHelpers'

function validateAuthorHandle(rule: StringRule) {
  return rule
    .required()
    .regex(HANDLE_RE, {name: 'author handle'})
    .custom((val) => validateNoForbiddenTerms(val))
}

export const authorType = defineType({
  name: 'author',
  title: 'Author',
  type: 'document',
  icon: UserIcon,
  fields: [
    defineField({
      name: 'name',
      title: 'Full Name',
      type: 'string',
      components: {input: ArticleTitleInput},
      description: <Text size={1}>Public display name</Text>,
      validation: (rule) => rule.required().min(2),
    }),
    defineField({
      name: 'handle',
      title: 'Handle',
      type: 'string',
      validation: validateAuthorHandle,
    }),
    defineField({
      name: 'email',
      title: 'Contact Email',
      type: 'email',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'role',
      title: 'Editorial Role',
      type: 'string',
      options: {
        list: [
          {title: 'Staff Writer', value: 'staff'},
          {title: 'Guest Contributor', value: 'guest'},
          {title: 'Managing Editor', value: 'editor'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'verified',
      title: 'Verified Author',
      type: 'boolean',
    }),
  ],
})
