import {UserIcon} from '@sanity/icons/User'
import {Card, Text} from '@sanity/ui'
import {defineField, defineType} from 'sanity'

import {authorValidation} from './author.validation'

export const author = defineType({
  name: 'author',
  title: 'Author',
  type: 'document',
  icon: UserIcon,
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: authorValidation.field('name'),
    }),
    defineField({
      name: 'email',
      title: 'Email',
      type: 'string',
      validation: authorValidation.field('email'),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'name',
        isUnique: authorValidation.isUnique('slug'),
      },
      validation: authorValidation.field('slug'),
    }),
    defineField({
      name: 'role',
      title: 'Role',
      type: 'string',
      options: {
        list: [
          {title: 'Staff Writer', value: 'staff'},
          {title: 'Guest Contributor', value: 'guest'},
          {title: 'Editor', value: 'editor'},
        ],
      },
      validation: authorValidation.field('role'),
    }),
    defineField({
      name: 'verified',
      title: 'Verified',
      type: 'boolean',
      validation: authorValidation.field('verified'),
    }),
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'email',
    },
    prepare({title, subtitle}) {
      return {
        title: title || 'Unnamed author',
        subtitle,
        media: (
          <Card padding={1}>
            <Text size={1}>
              <UserIcon />
            </Text>
          </Card>
        ),
      }
    },
  },
})
