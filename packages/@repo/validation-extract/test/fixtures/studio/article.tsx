import './article.css'

import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {Box, Card, Stack, Text} from '@sanity/ui'
import {defineArrayMember, defineField, defineType} from 'sanity'

import {articleValidation} from './article.validation'
import {CustomHeadlineInput} from './CustomHeadlineInput'

export const article = defineType({
  name: 'article',
  title: 'Article',
  type: 'document',
  icon: DocumentTextIcon,
  validation: articleValidation.typeValidation(),
  groups: [
    {name: 'editorial', title: 'Editorial', default: true},
    {name: 'distribution', title: 'Distribution'},
  ],
  orderings: [
    {
      title: 'Published At, New',
      name: 'publishedAtDesc',
      by: [{field: 'publishedAt', direction: 'desc'}],
    },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      group: 'editorial',
      components: {
        input: CustomHeadlineInput,
      },
      validation: articleValidation.field('title'),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'editorial',
      options: {
        source: 'title',
        isUnique: articleValidation.isUnique('slug'),
      },
      validation: articleValidation.field('slug'),
    }),
    defineField({
      name: 'featured',
      title: 'Featured',
      type: 'boolean',
    }),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      group: 'editorial',
      validation: articleValidation.field('summary'),
    }),
    defineField({
      name: 'readingTimeMinutes',
      title: 'Reading Time (Minutes)',
      type: 'number',
      validation: articleValidation.field('readingTimeMinutes'),
    }),
    defineField({
      name: 'rating',
      title: 'Editorial Rating',
      type: 'number',
      validation: articleValidation.field('rating'),
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {
        list: [
          {title: 'Draft', value: 'draft'},
          {title: 'In Review', value: 'in_review'},
          {title: 'Published', value: 'published'},
        ],
      },
      validation: articleValidation.field('status'),
    }),
    defineField({
      name: 'publishDate',
      title: 'Publish Date',
      type: 'date',
      validation: articleValidation.field('publishDate'),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published At',
      type: 'datetime',
      validation: articleValidation.field('publishedAt'),
    }),
    defineField({
      name: 'showAdvanced',
      title: 'Show Advanced Settings',
      type: 'boolean',
    }),
    defineField({
      name: 'publishWindow',
      title: 'Publish Window',
      type: 'object',
      group: 'distribution',
      // Conditional `hidden` stays in Studio schema TSX (`hidden: 'conditional'` in manifest,
      // sanitized cleanly on headless hydration).
      hidden: ({document}) => document?.showAdvanced === false,
      fields: [
        defineField({
          name: 'start',
          title: 'Window Start',
          type: 'date',
          validation: articleValidation.field('publishWindow.start'),
        }),
        defineField({
          name: 'end',
          title: 'Window End',
          type: 'date',
          validation: articleValidation.field('publishWindow.end'),
        }),
      ],
    }),
    defineField({
      name: 'contact',
      title: 'Editorial Contact',
      type: 'object',
      validation: articleValidation.field('contact'),
      fields: [
        defineField({name: 'email', title: 'Email', type: 'string'}),
        defineField({name: 'backupHandle', title: 'Backup Handle or URL', type: 'string'}),
      ],
    }),
    defineField({
      name: 'author',
      title: 'Author',
      type: 'reference',
      to: [{type: 'author'}],
      validation: articleValidation.field('author'),
    }),
    defineField({
      name: 'seo',
      title: 'SEO',
      type: 'seoFields',
      group: 'distribution',
      validation: articleValidation.field('seo'),
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'string',
          validation: articleValidation.field('tags[string]'),
        }),
      ],
      validation: articleValidation.field('tags'),
    }),
    defineField({
      name: 'body',
      title: 'Body',
      type: 'array',
      group: 'editorial',
      validation: articleValidation.field('body'),
      of: [
        defineArrayMember({
          type: 'block',
          marks: {
            annotations: [
              {
                name: 'link',
                title: 'External Link',
                type: 'object',
                fields: [
                  defineField({
                    name: 'href',
                    title: 'URL',
                    type: 'url',
                    validation: articleValidation.field('body[block]@link.href'),
                  }),
                  defineField({
                    name: 'blank',
                    title: 'Open in new tab',
                    type: 'boolean',
                  }),
                ],
              },
            ],
          },
          of: [
            defineArrayMember({
              name: 'callout',
              title: 'Inline Callout',
              type: 'object',
              icon: WarningOutlineIcon,
              fields: [
                defineField({
                  name: 'tone',
                  title: 'Tone',
                  type: 'string',
                  options: {
                    list: ['info', 'caution', 'critical'],
                  },
                }),
                defineField({
                  name: 'message',
                  title: 'Message',
                  type: 'string',
                  validation: articleValidation.field('body[block][callout].message'),
                }),
              ],
            }),
          ],
        }),
        defineArrayMember({
          name: 'figure',
          title: 'Figure',
          type: 'object',
          fields: [
            defineField({name: 'assetUrl', title: 'Asset URL', type: 'url'}),
            defineField({
              name: 'caption',
              title: 'Caption',
              type: 'string',
              validation: articleValidation.field('body[figure].caption'),
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'verificationUrl',
      title: 'External Verification URL',
      type: 'url',
      validation: articleValidation.field('verificationUrl'),
    }),
  ],
  preview: {
    select: {
      title: 'title',
      status: 'status',
      authorName: 'author.name',
    },
    prepare({title, status, authorName}) {
      return {
        title: title || 'Untitled article',
        subtitle: [status, authorName].filter(Boolean).join(' • '),
        media: (
          <Card padding={1} tone="primary">
            <Stack gap={1}>
              <Box>
                <Text size={1}>
                  <DocumentTextIcon />
                </Text>
              </Box>
            </Stack>
          </Card>
        ),
      }
    },
  },
})
