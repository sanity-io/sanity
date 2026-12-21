/**
 * The Studio: the model from `sanity.schema.ts`, with forms layered on top. Everything React lives
 * here and in the files it imports.
 */
import {BulbOutlineIcon} from '@sanity/icons/BulbOutline'
import {CalendarIcon} from '@sanity/icons/Calendar'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {LinkIcon} from '@sanity/icons/Link'
import {SearchIcon} from '@sanity/icons/Search'
import {TagIcon} from '@sanity/icons/Tag'
import {UserIcon} from '@sanity/icons/User'
import {defineConfig} from 'sanity'

import {defineForm, toStudioSchema} from '../src/form'
import {colorInput} from './colorPlugin'
import {CalloutPreview} from './components/CalloutPreview'
import {HeadlineInput} from './components/HeadlineInput'
import {RatingInput} from './components/RatingInput'
import {model} from './sanity.schema'

const {article, author, callout, category, seo} = model.byName

export const articleForm = defineForm(article, {
  icon: DocumentTextIcon,
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'publishing', title: 'Publishing', icon: CalendarIcon},
    {name: 'seo', title: 'SEO', icon: SearchIcon},
  ],
  fieldsets: [{name: 'schedule', title: 'Schedule', options: {collapsible: true, collapsed: true}}],
  orderings: [
    {title: 'Newest', name: 'publishedAtDesc', by: [{field: 'publishedAt', direction: 'desc'}]},
  ],
  initialValue: {status: 'draft', featured: false, tags: []},
  preview: {
    select: {title: 'title', author: 'author.name', media: 'heroImage'},
    prepare: ({title, author: authorName, media}) => ({
      title,
      subtitle: authorName ? `by ${authorName}` : undefined,
      media,
    }),
  },
  fields: {
    title: {group: 'content', components: {input: HeadlineInput}, placeholder: 'A clear headline'},
    slug: {group: 'content', options: {source: 'title', maxLength: 96}},
    status: {group: 'publishing', options: {layout: 'radio', direction: 'horizontal'}},
    publishedAt: {
      group: 'publishing',
      fieldset: 'schedule',
      readOnly: ({document}) => document?.status !== 'published',
    },
    publishWindow: {
      group: 'publishing',
      fieldset: 'schedule',
      options: {columns: 2},
      fields: {end: {description: 'The last day the article is promoted'}},
    },
    author: {group: 'content', options: {disableNew: true}},
    categories: {
      group: 'content',
      of: {reference: {options: {filter: '!(_id in path("drafts.**"))'}}},
    },
    tags: {group: 'content', options: {layout: 'tags'}},
    featured: {group: 'publishing'},
    summary: {group: 'content', rows: 3, hidden: ({parent}) => !parent?.featured},
    rating: {group: 'content', components: {input: RatingInput}, initialValue: 3},
    heroImage: {
      group: 'content',
      options: {hotspot: true},
      fields: {alt: {placeholder: 'Alt text'}},
    },
    body: {
      group: 'content',
      of: {
        block: {
          of: {callout: {icon: BulbOutlineIcon}},
          marks: {annotations: {link: {icon: LinkIcon, title: 'Link'}}},
        },
        callout: {icon: BulbOutlineIcon, components: {preview: CalloutPreview}},
      },
    },
    seo: {group: 'seo', options: {collapsible: true}},
    accent: {group: 'content'},
    sourceUrl: {
      group: 'content',
      hidden: ({currentUser}) => !currentUser?.roles.some((role) => role.name === 'administrator'),
    },
  },
})

export const authorForm = defineForm(author, {
  icon: UserIcon,
  initialValue: {role: 'staff', verified: false},
  preview: {select: {title: 'name', subtitle: 'role'}},
  fields: {
    role: {options: {layout: 'radio'}},
    verified: {
      readOnly: ({currentUser}) =>
        !currentUser?.roles.some((role) => role.name === 'administrator'),
    },
  },
})

export const categoryForm = defineForm(category, {
  icon: TagIcon,
  fields: {slug: {options: {source: 'title'}}},
})

export const seoForm = defineForm(seo, {
  fields: {
    metaTitle: {placeholder: 'Defaults to the title'},
    metaDescription: {rows: 2},
  },
})

export const calloutForm = defineForm(callout, {
  icon: BulbOutlineIcon,
  preview: {select: {title: 'message', subtitle: 'tone'}},
  fields: {tone: {options: {layout: 'radio'}}},
})

export const schemaTypes = toStudioSchema(model, [
  articleForm,
  authorForm,
  categoryForm,
  seoForm,
  calloutForm,
])

export default defineConfig({
  name: 'editorial',
  projectId: 'spike',
  dataset: 'test',
  plugins: [colorInput()],
  schema: {types: schemaTypes},
})
