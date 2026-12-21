/**
 * The data model and its validation: no React, no `@sanity/ui`, no Studio components. This file is
 * what the headless validation bundle is built from, as it is.
 */
import {defineArrayMember, defineField, defineType} from '@sanity/types'

import {defineModel} from '../src/model'

const API_VERSION = '2025-02-19'

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

// Spread into `options.list`, these keep their literal types, so forms get a union, not `string`
const ROLES = ['staff', 'contributor', 'guest'] as const
const STATUSES = ['draft', 'review', 'published'] as const
const TONES = [
  {title: 'Note', value: 'note'},
  {title: 'Warning', value: 'warning'},
] as const

/** Published id of a draft or published document */
function publishedId(id: string): string {
  return id.startsWith('drafts.') ? id.slice('drafts.'.length) : id
}

const author = defineType({
  name: 'author',
  type: 'document',
  title: 'Author',
  fields: [
    defineField({
      name: 'name',
      type: 'string',
      validation: (rule) => rule.required().min(2).max(80),
    }),
    defineField({
      name: 'email',
      type: 'string',
      validation: (rule) => rule.email(),
    }),
    defineField({
      name: 'role',
      type: 'string',
      options: {list: [...ROLES]},
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'verified', type: 'boolean'}),
  ],
})

const category = defineType({
  name: 'category',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'slug', type: 'slug', validation: (rule) => rule.required()}),
  ],
})

const seo = defineType({
  name: 'seo',
  type: 'object',
  fields: [
    defineField({
      name: 'metaTitle',
      type: 'string',
      validation: (rule) => [
        rule.required(),
        rule.max(60).warning('Search engines cut titles longer than 60 characters'),
      ],
    }),
    defineField({
      name: 'metaDescription',
      type: 'text',
      validation: (rule) => rule.max(160).info('Keep descriptions under 160 characters'),
    }),
    defineField({name: 'noIndex', type: 'boolean'}),
  ],
})

const callout = defineType({
  name: 'callout',
  type: 'object',
  fields: [
    defineField({
      name: 'tone',
      type: 'string',
      options: {list: [...TONES]},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'message',
      type: 'string',
      validation: (rule) => rule.required().min(5).max(160),
    }),
  ],
})

interface PortableTextNode {
  _key?: string
  _type?: string
  children?: {text?: string}[]
}

/** Callouts in a Portable Text value, both as blocks and inline */
function countCallouts(blocks: readonly PortableTextNode[]): number {
  let count = 0
  for (const block of blocks) {
    if (block._type === 'callout') count++
    for (const child of block.children ?? []) {
      if ((child as PortableTextNode)._type === 'callout') count++
    }
  }
  return count
}

const article = defineType({
  name: 'article',
  type: 'document',
  title: 'Article',
  validation: (rule) =>
    rule.custom((document) =>
      document?.featured && !(typeof document.summary === 'string' && document.summary.trim())
        ? {message: 'A featured article needs a summary', path: ['summary']}
        : true,
    ),
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      validation: (rule) => [
        rule.required().min(5).max(80),
        rule
          .custom((value: string | undefined) =>
            value?.includes('TODO') ? 'The title still says TODO' : true,
          )
          .warning(),
      ],
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {
        // Unique across articles and categories, which share URLs
        isUnique: async (slug, context) => {
          const {document, getClient} = context
          if (!document) return true
          return getClient({apiVersion: API_VERSION})
            .withConfig({perspective: 'raw'})
            .fetch<boolean>(
              '!defined(*[_type in ["article", "category"] && slug.current == $slug && !sanity::versionOf($published)][0]._id)',
              {slug, published: publishedId(document._id)},
              {signal: context.signal},
            )
        },
      },
      validation: (rule) =>
        rule
          .required()
          .custom((value: {current?: string} | undefined) =>
            !value?.current || SLUG_PATTERN.test(value.current)
              ? true
              : 'Use lowercase letters, numbers and dashes',
          ),
    }),
    defineField({
      name: 'status',
      type: 'string',
      options: {list: [...STATUSES]},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'publishedAt',
      type: 'datetime',
      validation: (rule) =>
        rule.custom((value: string | undefined, context) =>
          (context.document as {status?: string} | undefined)?.status === 'published' && !value
            ? 'A published article needs a publish date'
            : true,
        ),
    }),
    defineField({
      name: 'publishWindow',
      type: 'object',
      fields: [
        defineField({name: 'start', type: 'date', validation: (rule) => rule.required()}),
        defineField({
          name: 'end',
          type: 'date',
          validation: (rule) => [
            rule.required().min(rule.valueOfField('start')),
            rule
              .custom((end: string | undefined, context) => {
                const start = (context.parent as {start?: string} | undefined)?.start
                return start && end === start ? 'The window closes the day it opens' : true
              })
              .warning(),
          ],
        }),
      ],
    }),
    defineField({
      name: 'author',
      type: 'reference',
      to: [{type: 'author'}],
      validation: (rule) =>
        rule.required().custom(async (value: {_ref?: string} | undefined, context) => {
          if (!value?._ref) return true
          const target = await context
            .getClient({apiVersion: API_VERSION})
            .fetch<{verified?: boolean} | null>(
              '*[_id == $id][0]{verified}',
              {id: value._ref},
              {
                signal: context.signal,
              },
            )
          return target && !target.verified ? 'The author is not verified yet' : true
        }),
    }),
    defineField({
      name: 'categories',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'category'}]})],
      validation: (rule) => rule.unique().max(3),
    }),
    defineField({
      name: 'tags',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'string',
          validation: (rule) => rule.regex(/^[a-z0-9-]+$/, {name: 'tag'}),
        }),
      ],
      validation: (rule) => rule.min(1).max(8).unique(),
    }),
    defineField({name: 'featured', type: 'boolean'}),
    defineField({name: 'summary', type: 'text'}),
    defineField({
      name: 'rating',
      type: 'number',
      validation: (rule) => rule.min(0).max(5).precision(1),
    }),
    defineField({
      name: 'heroImage',
      type: 'image',
      options: {accept: 'image/*'},
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          validation: (rule) =>
            rule.custom((alt: string | undefined, context) =>
              (context.parent as {asset?: unknown} | undefined)?.asset && !alt
                ? 'Describe the image for screen readers'
                : true,
            ),
        }),
      ],
    }),
    defineField({
      name: 'body',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          of: [defineArrayMember({type: 'callout'})],
          marks: {
            annotations: [
              defineArrayMember({
                name: 'link',
                type: 'object',
                fields: [
                  defineField({
                    name: 'href',
                    type: 'url',
                    validation: (rule) => rule.required().uri({scheme: ['https', 'mailto']}),
                  }),
                ],
              }),
            ],
          },
        }),
        defineArrayMember({type: 'callout'}),
      ],
      validation: (rule) =>
        rule
          .required()
          .custom((blocks: PortableTextNode[] | undefined) =>
            blocks && countCallouts(blocks) > 2 ? 'Use at most two callouts' : true,
          ),
    }),
    defineField({name: 'seo', type: 'seo', validation: (rule) => rule.required()}),
    defineField({
      name: 'accent',
      type: 'color',
      validation: (rule) =>
        rule.custom((color: {alpha?: number} | undefined) =>
          color?.alpha !== undefined && color.alpha < 0.5
            ? 'The accent color is too transparent to read'
            : true,
        ),
    }),
    defineField({
      name: 'sourceUrl',
      type: 'url',
      validation: (rule) =>
        rule.uri({scheme: ['https', 'http']}).custom(async (url: string | undefined, context) => {
          if (!url) return true
          const response = await fetch(url, {signal: context.signal})
          // Throwing leaves the check pending instead of reporting a finding
          if (!response.ok) throw new Error(`The source check answered ${response.status}`)
          const verdict = (await response.json()) as {allowed?: boolean; reason?: string}
          return verdict.allowed ? true : (verdict.reason ?? 'The source is not allowed')
        }),
    }),
  ],
})

/** What the `color-input` plugin registers. The headless validator compiles this stand-in. */
const color = defineType({
  name: 'color',
  type: 'object',
  fields: [
    defineField({name: 'hex', type: 'string'}),
    defineField({name: 'alpha', type: 'number'}),
  ],
})

export const model = defineModel({
  name: 'editorial',
  types: [author, category, seo, callout, article],
  external: [color],
})
