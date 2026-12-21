import {SearchIcon} from '@sanity/icons/Search'
import {Badge} from '@sanity/ui'
import {defineField, defineType} from 'sanity'

import {seoFieldsValidation} from './seoFields.validation'

export const seoFields = defineType({
  name: 'seoFields',
  title: 'SEO Fields',
  type: 'object',
  icon: SearchIcon,
  fields: [
    defineField({
      name: 'metaTitle',
      title: 'Meta Title',
      type: 'string',
      validation: seoFieldsValidation.field('metaTitle'),
    }),
    defineField({
      name: 'canonicalUrl',
      title: 'Canonical URL',
      type: 'url',
      validation: seoFieldsValidation.field('canonicalUrl'),
    }),
    defineField({
      name: 'noindex',
      title: 'Hide from search engines',
      type: 'boolean',
      validation: seoFieldsValidation.field('noindex'),
    }),
  ],
  preview: {
    select: {
      title: 'metaTitle',
      noindex: 'noindex',
    },
    prepare({title, noindex}) {
      return {
        title: title || 'Missing SEO title',
        media: noindex ? <Badge tone="caution">noindex</Badge> : SearchIcon,
      }
    },
  },
})
