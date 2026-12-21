import {
  compileContainers,
  getAnnotation,
  getChildren,
  getTextBlock,
  type TraversalSnapshot,
} from '@portabletext/traversal'
import {defineArrayMember, defineField, defineType} from 'sanity'

export const EDITORIAL_STATUSES = [
  {title: 'Draft', value: 'draft'},
  {title: 'In Review', value: 'in_review'},
  {title: 'Approved', value: 'approved'},
] as const

const PT_SCHEMA: TraversalSnapshot['context']['schema'] = {
  block: {name: 'block'},
  span: {name: 'span'},
  styles: [],
  lists: [],
  decorators: [],
  annotations: [{name: 'link', fields: [{name: 'href', type: 'string'}]}],
  blockObjects: [],
  inlineObjects: [],
}

const PT_CONTAINERS = compileContainers(PT_SCHEMA, [])

const BLOCKED_LINK_HOSTS = new Set(['bit.ly', 'tinyurl.com'])

export const contributorValidationOnly = defineType({
  name: 'contributor',
  type: 'document',
  title: 'Contributor',
  fields: [
    defineField({
      name: 'name',
      type: 'string',
      validation: (Rule) => Rule.required().min(2).max(80),
    }),
    defineField({
      name: 'contactEmail',
      type: 'email',
      validation: (Rule) => Rule.required(),
    }),
  ],
})

export const articleValidationOnly = defineType({
  name: 'article',
  type: 'document',
  title: 'Article',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      description: 'Headline shown on article pages.',
      validation: (Rule) => Rule.required().min(8).max(120),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {
        isUnique: async (slug, context) => {
          const client = context.getClient({apiVersion: '2025-02-01'})
          const id = context.document?._id.replace(/^drafts\./, '') ?? ''
          const count = await client.fetch<number>(
            'count(*[_type == "article" && slug.current == $slug && !(_id in [$draft, $published])])',
            {slug, draft: `drafts.${id}`, published: id},
          )
          return count === 0
        },
      },
      validation: (Rule) =>
        Rule.required().custom((val) => {
          if (!val?.current) return true
          return /^[a-z0-9-]+$/.test(val.current)
            ? true
            : 'Slug may only contain lowercase letters, numbers, and hyphens'
        }),
    }),
    defineField({
      name: 'editorialCode',
      type: 'string',
      validation: (Rule) =>
        Rule.required()
          .regex(/^ED-\d{4}$/, {name: 'editorial code'})
          .custom(async (value, context) => {
            if (!value) return true
            const client = context.getClient({apiVersion: '2025-02-01'})
            const docId = context.document?._id.replace(/^drafts\./, '') ?? ''
            const duplicates = await client.fetch<number>(
              'count(*[_type == "article" && editorialCode == $code && !(_id in [$draft, $published])])',
              {code: value, draft: `drafts.${docId}`, published: docId},
            )
            return duplicates === 0 ? true : `Editorial code ${value} is already in use`
          }),
    }),
    defineField({
      name: 'status',
      type: 'string',
      options: {
        list: [...EDITORIAL_STATUSES],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'schedule',
      type: 'object',
      fields: [
        defineField({
          name: 'archived',
          type: 'boolean',
        }),
        defineField({
          name: 'publishDate',
          type: 'datetime',
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: 'endDate',
          type: 'datetime',
          hidden: ({parent}) => (parent as {archived?: boolean} | undefined)?.archived === true,
          validation: (Rule, context) => {
            if (context?.hidden) return Rule.skip()
            return Rule.custom((endDate, ctx) => {
              const parent = ctx.parent as {publishDate?: string} | undefined
              if (!endDate || !parent?.publishDate) return true
              return new Date(endDate) > new Date(parent.publishDate)
                ? true
                : 'End date must be after publish date'
            })
          },
        }),
      ],
    }),
    defineField({
      name: 'heroImage',
      type: 'image',
      options: {
        accept: 'image/png,image/jpeg',
      },
    }),
    defineField({
      name: 'canonicalUrl',
      type: 'url',
      validation: (Rule) =>
        Rule.uri({scheme: ['https']}).custom(async (value) => {
          if (!value) return true
          const response = await fetch(value, {method: 'HEAD'})
          return response.ok ? true : `Canonical URL check failed (${response.status})`
        }),
    }),
    defineField({
      name: 'leadAuthor',
      type: 'reference',
      to: [{type: 'contributor'}],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'body',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [
            {title: 'Normal', value: 'normal'},
            {title: 'Heading 2', value: 'h2'},
          ],
          lists: [{title: 'Bullet', value: 'bullet'}],
          marks: {
            decorators: [{title: 'Highlight', value: 'highlight'}],
            annotations: [
              {
                name: 'link',
                type: 'object',
                title: 'Link',
                fields: [
                  defineField({
                    name: 'href',
                    type: 'url',
                    validation: (Rule) => Rule.required().uri({scheme: ['https', 'http']}),
                  }),
                ],
              },
            ],
          },
        }),
      ],
      validation: (Rule) =>
        Rule.required().custom((blocks) => {
          if (!Array.isArray(blocks) || blocks.length === 0) return true
          const snapshot: TraversalSnapshot = {
            context: {
              schema: PT_SCHEMA,
              containers: PT_CONTAINERS,
              value: blocks as TraversalSnapshot['context']['value'],
            },
          }
          let totalWords = 0
          for (const entry of getChildren(snapshot, [])) {
            const textBlock = getTextBlock(snapshot, entry.path)
            if (!textBlock) continue
            const text = textBlock.node.children
              .map((child) => ('text' in child && typeof child.text === 'string' ? child.text : ''))
              .join(' ')
            const words = text.trim().split(/\s+/).filter(Boolean)
            totalWords += words.length

            for (const markDef of textBlock.node.markDefs ?? []) {
              const annotation = getAnnotation(snapshot, [
                ...entry.path,
                'markDefs',
                {_key: markDef._key},
              ])
              if (annotation?.node._type === 'link' && typeof annotation.node.href === 'string') {
                const host = new URL(annotation.node.href).hostname
                if (BLOCKED_LINK_HOSTS.has(host)) {
                  return `Shortened link domain "${host}" is not allowed in article body`
                }
              }
            }
          }
          return totalWords <= 300 ? true : `Article body exceeds 300 words (${totalWords})`
        }),
    }),
  ],
})

export const baselineSchemaTypes = [contributorValidationOnly, articleValidationOnly]
export default baselineSchemaTypes
