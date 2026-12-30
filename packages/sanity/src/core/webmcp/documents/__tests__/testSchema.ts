import {defineArrayMember, defineField, defineType} from '@sanity/types'

import {type SingleWorkspace} from '../../../config/types'

const CustomInput = () => null

const article = defineType({
  name: 'article',
  type: 'document',
  groups: [{name: 'main'}, {name: 'secret', hidden: true}],
  fieldsets: [{name: 'closed', hidden: ({document}) => document?.isOpen !== true}],
  fields: [
    defineField({name: 'title', type: 'string'}),
    defineField({name: 'isOpen', type: 'boolean'}),
    defineField({name: 'count', type: 'number'}),
    defineField({name: 'legacyId', type: 'string', readOnly: true}),
    defineField({
      name: 'subtitle',
      type: 'string',
      hidden: ({document}) => document?.isOpen !== true,
    }),
    defineField({name: 'inFieldset', type: 'string', fieldset: 'closed'}),
    defineField({name: 'inHiddenGroup', type: 'string', group: 'secret'}),
    defineField({name: 'custom', type: 'string', components: {input: CustomInput}}),
    defineField({name: 'tags', type: 'array', of: [defineArrayMember({type: 'string'})]}),
    defineField({
      name: 'seo',
      type: 'object',
      fields: [
        defineField({name: 'title', type: 'string'}),
        defineField({name: 'locked', type: 'string', readOnly: true}),
      ],
    }),
    defineField({
      name: 'links',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'link',
          fields: [
            defineField({name: 'label', type: 'string'}),
            defineField({
              name: 'code',
              type: 'string',
              readOnly: ({parent}) => parent?.label === 'fixed',
            }),
          ],
        }),
      ],
    }),
    defineField({name: 'body', type: 'array', of: [defineArrayMember({type: 'block'})]}),
  ],
})

const setting = defineType({
  name: 'setting',
  type: 'document',
  liveEdit: true,
  fields: [defineField({name: 'title', type: 'string'})],
})

const broken = defineType({
  name: 'broken',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string'}),
    defineField({
      name: 'failing',
      type: 'string',
      readOnly: () => {
        throw new Error('No such role')
      },
    }),
  ],
})

const frozen = Object.assign(
  defineType({
    name: 'frozen',
    type: 'document',
    fields: [defineField({name: 'title', type: 'string'})],
  }),
  {__experimental_actions: ['publish']},
)

export const TEST_CONFIG: Partial<SingleWorkspace> = {
  document: {
    // The Studio leaves out templates with parameters unless the config offers them
    newDocumentOptions: (items) => [...items, {templateId: 'article-with-title'}],
  },
  schema: {
    types: [article, setting, broken, frozen],
    templates: (templates) => [
      ...templates,
      {
        id: 'article-with-title',
        title: 'Article with a title',
        schemaType: 'article',
        parameters: [{name: 'title', type: 'string'}],
        value: ({title}: {title?: string}) => ({title, legacyId: 'from-template'}),
      },
      {
        id: 'article-failing',
        title: 'Article that fails',
        schemaType: 'article',
        value: () => {
          throw new Error('No connection')
        },
      },
    ],
  },
}
