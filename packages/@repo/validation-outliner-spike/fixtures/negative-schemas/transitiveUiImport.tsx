import {toPlainText} from '@portabletext/react'
import {type PortableTextBlock} from '@sanity/types'
import {defineField, defineType} from 'sanity'

import {ArticleTitleInput} from '../blog-studio/schema/components/ArticleTitleInput'

export const transitiveUiImportSchema = defineType({
  name: 'transitiveUiDoc',
  type: 'document',
  fields: [
    defineField({
      name: 'ptFromReact',
      type: 'array',
      of: [{type: 'block'}],
      validation: (rule) =>
        rule.custom((blocks) => {
          const text = toPlainText((blocks ?? []) as PortableTextBlock[])
          return text.length > 0 ? true : 'Empty text'
        }),
    }),
    defineField({
      name: 'localUiImportRef',
      type: 'string',
      validation: (rule) =>
        rule.custom((val) =>
          typeof ArticleTitleInput === 'function' && !val ? 'Need value' : true,
        ),
    }),
  ],
})
