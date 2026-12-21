import {defineContainer} from '@portabletext/editor'
import {defineBehavior} from '@portabletext/editor/behaviors'
import {
  compileContainers,
  getAnnotation,
  getChildren,
  getTextBlock,
  type TraversalSnapshot,
} from '@portabletext/traversal'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {SparklesIcon} from '@sanity/icons/Sparkles'
import {UserIcon} from '@sanity/icons/User'
import {Button, Card, Stack, Text} from '@sanity/ui'
import {type ReactNode, useCallback, useState} from 'react'
import {
  defineArrayMember,
  defineField,
  defineType,
  type ObjectInputProps,
  type PortableTextPluginsProps,
  set,
  unset,
} from 'sanity'
import {styled} from 'styled-components'
import {Box} from 'ui5'

import styles from './articleStyles.module.css'
import {ColocatedHeadlineInput} from './ColocatedInput'

export const EDITORIAL_STATUSES = [
  {title: 'Draft', value: 'draft'},
  {title: 'In Review', value: 'in_review'},
  {title: 'Approved', value: 'approved'},
] as const

const BLOCKED_LINK_HOSTS = new Set(['bit.ly', 'tinyurl.com'])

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

const StyledBadge = styled(Card)`
  border-radius: 4px;
`

const HighlightDecorator = ({children}: {children: ReactNode}) => (
  <mark className={styles.badge}>{children}</mark>
)

const customPtContainer = defineContainer({type: 'callout', arrayField: 'body'})
const customPtBehavior = defineBehavior({
  on: 'insert.text',
  actions: [() => []],
})

function ArticlePortableTextPlugins(props: PortableTextPluginsProps) {
  return (
    <Box data-testid="inline-pt-plugins">
      {customPtContainer.type}
      {customPtBehavior.on}
      {props.renderDefault(props)}
    </Box>
  )
}

export function InlineArticleScheduleInput(props: ObjectInputProps) {
  const [expanded, setExpanded] = useState(true)
  const onClearEnd = useCallback(() => {
    props.onChange(
      props.value?.endDate ? unset(['endDate']) : set('2026-12-31T00:00:00Z', ['endDate']),
    )
  }, [props])

  return (
    <StyledBadge padding={3} className={styles.wrapper} data-testid="inline-schedule-input">
      <Stack gap={2}>
        <Text size={1}>Inline Article Schedule Input Marker</Text>
        <Button
          text={expanded ? 'Toggle Schedule' : 'Show Schedule'}
          onClick={() => {
            setExpanded((prev) => !prev)
            onClearEnd()
          }}
        />
        {expanded ? props.renderDefault(props) : null}
      </Stack>
    </StyledBadge>
  )
}

export const contributorColocated = defineType({
  name: 'contributor',
  type: 'document',
  title: 'Contributor',
  icon: UserIcon,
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
  preview: {
    select: {title: 'name', subtitle: 'contactEmail'},
    prepare({title, subtitle}) {
      return {
        title: title || 'Unnamed contributor',
        subtitle,
        media: <UserIcon />,
      }
    },
  },
})

export const articleColocated = defineType({
  name: 'article',
  type: 'document',
  title: 'Article',
  icon: DocumentTextIcon,
  groups: [
    {name: 'content', title: 'Content'},
    {name: 'meta', title: 'Metadata'},
  ],
  fieldsets: [{name: 'publishing', title: 'Publishing', options: {collapsible: true}}],
  orderings: [
    {
      title: 'Title ascending',
      name: 'titleAsc',
      by: [{field: 'title', direction: 'asc'}],
    },
  ],
  initialValue: () => ({
    status: 'draft',
  }),
  renderMembers: (members) => members,
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      group: 'content',
      description: 'Headline shown on article pages.',
      components: {
        input: ColocatedHeadlineInput,
      },
      validation: (Rule) => Rule.required().min(8).max(120),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'meta',
      description: (
        <span>
          URL identifier <SparklesIcon />
        </span>
      ),
      options: {
        source: 'title',
        slugify: (input: string) => input.toLowerCase().replaceAll(/\s+/g, '-'),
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
      group: 'meta',
      readOnly: ({document}) => document?.status === 'approved',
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
      fieldset: 'publishing',
      options: {
        list: [...EDITORIAL_STATUSES],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'schedule',
      type: 'object',
      fieldset: 'publishing',
      components: {
        input: InlineArticleScheduleInput,
      },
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
        hotspot: true,
        sources: [],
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
      options: {
        filter: 'contactEmail != null',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'body',
      type: 'array',
      group: 'content',
      components: {
        portableText: {
          plugins: ArticlePortableTextPlugins,
        },
      },
      of: [
        defineArrayMember({
          type: 'block',
          styles: [
            {title: 'Normal', value: 'normal'},
            {title: 'Heading 2', value: 'h2', component: ({children}) => <h2>{children}</h2>},
          ],
          lists: [{title: 'Bullet', value: 'bullet', icon: SparklesIcon}],
          marks: {
            decorators: [
              {
                title: 'Highlight',
                value: 'highlight',
                icon: SparklesIcon,
                component: HighlightDecorator,
              },
            ],
            annotations: [
              {
                name: 'link',
                type: 'object',
                title: 'Link',
                icon: DocumentTextIcon,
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
  preview: {
    select: {title: 'title', status: 'status'},
    prepare({title, status}) {
      const label = EDITORIAL_STATUSES.find((s) => s.value === status)?.title ?? status
      return {
        title: title || 'Untitled article',
        subtitle: `Status: ${label}`,
        media: <DocumentTextIcon />,
      }
    },
  },
})

export const colocatedSchemaTypes = [contributorColocated, articleColocated]
export default colocatedSchemaTypes
