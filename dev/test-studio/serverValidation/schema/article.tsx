import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {StarIcon} from '@sanity/icons/Star'
import {defineField, defineType} from 'sanity'

import {ArticleTitleInput} from './ArticleTitleInput'
import {isTaken} from './duplicates'
import {SLOW_CHECK_MS, wait} from './slowCheck'

const API_VERSION = '2025-02-19'
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * An ordinary Studio schema file: rules next to icons, a custom input and a JSX preview. The build
 * outlines the rules, so the Studio's worker and the Functions run them without the UI code.
 */
export const serverValidatedArticle = defineType({
  name: 'serverValidatedArticle',
  title: 'Server-validated article',
  type: 'document',
  icon: DocumentTextIcon,
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      components: {input: ArticleTitleInput},
      validation: (rule) => rule.required().min(3).max(60),
    }),
    defineField({
      name: 'slug',
      type: 'string',
      description: 'Lowercase words separated by dashes. Must be unique among articles.',
      validation: (rule) => [
        rule.required(),
        rule.regex(SLUG_PATTERN, {name: 'slug'}).error('Use lowercase words separated by dashes'),
        rule.custom(async (value, context) => {
          if (typeof value !== 'string' || !SLUG_PATTERN.test(value)) return true
          // Needs a client, so the worker leaves it to the server: it shows as pending until then.
          const client = context.getClient({apiVersion: API_VERSION})
          await wait(SLOW_CHECK_MS, context.signal)
          const taken = await isTaken({
            client,
            query: `count(*[
              _type == "serverValidatedArticle" && slug == $value &&
              !(_id in [$publishedId, "drafts." + $publishedId]) &&
              !(_id in path("versions.**"))
            ])`,
            value,
            documentId: context.document?._id,
            signal: context.signal,
          })
          return taken ? 'Another article already uses this slug' : true
        }),
      ],
    }),
    defineField({
      name: 'shortUrl',
      title: 'Short URL',
      type: 'slug',
      description: 'Optional. Must be unique among articles.',
      options: {
        source: 'title',
        maxLength: 20,
        isUnique: async (value, context) =>
          !(await isTaken({
            client: context.getClient({apiVersion: API_VERSION}),
            query: `count(*[
              _type == "serverValidatedArticle" && shortUrl.current == $value &&
              !(_id in [$publishedId, "drafts." + $publishedId]) &&
              !(_id in path("versions.**"))
            ])`,
            value,
            documentId: context.document?._id,
            signal: context.signal,
          })),
      },
    }),
    defineField({
      name: 'contactEmail',
      type: 'string',
      validation: (rule) => rule.email().warning('This does not look like an email address'),
    }),
    defineField({
      name: 'featured',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'summary',
      type: 'text',
      rows: 3,
      validation: (rule) =>
        rule.custom((value, context) => {
          const featured = (context.parent as {featured?: boolean} | undefined)?.featured
          if (!featured) return true
          if (typeof value !== 'string' || value.trim().length < 20) {
            return 'Featured articles need a summary of at least 20 characters'
          }
          return true
        }),
    }),
  ],
  preview: {
    select: {title: 'title', subtitle: 'slug', featured: 'featured'},
    prepare: ({title, subtitle, featured}) => ({
      title,
      subtitle,
      media: featured ? <StarIcon /> : <DocumentTextIcon />,
    }),
  },
})
