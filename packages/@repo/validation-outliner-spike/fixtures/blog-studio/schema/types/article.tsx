import '../styles/article.css'

import {toPlainText} from '@portabletext/toolkit'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {TagIcon} from '@sanity/icons/Tag'
import {type PortableTextBlock} from '@sanity/types'
import {Badge, Text} from '@sanity/ui'
import {
  defineArrayMember,
  defineField,
  defineType,
  type NumberRule,
  type SlugValidationContext,
} from 'sanity'

import {ArticleBadgePreview} from '../components/ArticleBadgePreview'
import {ArticleTitleInput} from '../components/ArticleTitleInput'
import {
  checkExternalSlugPolicy,
  EDITORIAL_CODE_RE,
  extractPortableTextWordCount,
  validateNoForbiddenTerms,
} from '../helpers/pureValidationHelpers'

const MAX_TITLE_LEN = 120
const MIN_BODY_WORDS = 3

// Unused in validation; must NOT be pulled into ?sanity-validation-chunk
const STUDIO_BADGE_TONE = 'primary'

export const articleType = defineType({
  name: 'article',
  title: 'Article',
  type: 'document',
  icon: DocumentTextIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description: <Text size={1}>Editorial headline. Avoid draft placeholder words.</Text>,
      components: {
        input: ArticleTitleInput,
      },
      validation: (rule) =>
        rule
          .required()
          .min(5)
          .max(MAX_TITLE_LEN)
          .custom((val) => validateNoForbiddenTerms(val)),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
        async isUnique(slug: string, context: SlugValidationContext) {
          const policyAllowed = await checkExternalSlugPolicy(slug)
          if (!policyAllowed) {
            return false
          }
          const client = context.getClient({apiVersion: '2025-01-01'})
          const docId = context.document?._id?.replace(/^drafts\./, '') ?? ''
          const existingCount = await client.fetch<number>(
            'count(*[_type == "article" && slug.current == $slug && !(_id in [$id, $draftId])])',
            {slug, id: docId, draftId: `drafts.${docId}`},
          )
          return existingCount === 0
        },
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'lowestTemperature',
      title: 'Lowest Recommended Temperature (°C)',
      type: 'number',
      validation: (rule) => rule.required().min(-100),
    }),
    defineField({
      name: 'highestTemperature',
      title: 'Highest Recommended Temperature (°C)',
      type: 'number',
      validation: (rule) => rule.required().positive().min(rule.valueOfField('lowestTemperature')),
    }),
    defineField({
      name: 'editorialCode',
      title: 'Editorial Code',
      type: 'string',
      validation: (rule) => [
        rule.required(),
        rule.regex(EDITORIAL_CODE_RE, {
          name: 'editorial code',
        }),
      ],
    }),
    defineField({
      name: 'featuredRank',
      title: 'Featured Rank',
      type: 'number',
      validation(rule: NumberRule) {
        return rule.integer().min(1).max(10)
      },
    }),
    defineField({
      name: 'author',
      title: 'Author',
      type: 'reference',
      to: [{type: 'author'}],
      validation: (rule) =>
        rule.required().custom(async (value, context) => {
          const ref = (value as {_ref?: string} | undefined)?._ref
          if (!ref) {
            return true
          }
          const client = context.getClient({apiVersion: '2025-01-01'})
          const isVerified = await client.fetch<boolean | null>('*[_id == $id][0].verified', {
            id: ref,
          })
          if (isVerified === false) {
            return 'Referenced author must be verified before publishing'
          }
          return true
        }),
    }),
    defineField({
      name: 'categories',
      title: 'Categories',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'category'}]}],
      validation: (rule) => rule.min(1).max(3).unique(),
    }),
    defineField({
      name: 'seo',
      title: 'SEO Metadata',
      type: 'seo',
    }),
    defineField({
      name: 'body',
      title: 'Body',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          marks: {
            annotations: [
              {
                name: 'link',
                title: 'External Link',
                type: 'object',
                icon: TagIcon,
                fields: [
                  {
                    name: 'href',
                    title: 'URL',
                    type: 'url',
                    validation: (rule) =>
                      rule.required().uri({scheme: ['https', 'http'], allowRelative: false}),
                  },
                ],
              },
            ],
          },
          validation: (rule) =>
            rule.custom((blockValue) => {
              const text = toPlainText(
                (blockValue ?? []) as Parameters<typeof toPlainText>[0],
              ).trim()
              if (text.includes('FIXME')) {
                return 'Block text must not contain FIXME markers'
              }
              return true
            }),
        }),
      ],
      validation: (rule) =>
        rule.required().custom((blocks) => {
          const count = extractPortableTextWordCount(blocks)
          if (count < MIN_BODY_WORDS) {
            return `Article body must contain at least ${MIN_BODY_WORDS} words`
          }
          return true
        }),
    }),
    defineField({
      name: 'internalLockFlag',
      title: 'Internal Lock Flag',
      type: 'boolean',
      hidden: true,
    }),
  ],
  preview: {
    select: {
      title: 'title',
      editorialCode: 'editorialCode',
    },
    prepare({title, editorialCode}: {title?: string; editorialCode?: string}) {
      return {
        title: title ?? 'Untitled Article',
        subtitle: editorialCode ?? 'No code',
        media: <ArticleBadgePreview status={STUDIO_BADGE_TONE} />,
      }
    },
  },
})

export function InlineStudioTag({label}: {label: string}) {
  return <Badge tone={STUDIO_BADGE_TONE}>{label}</Badge>
}
