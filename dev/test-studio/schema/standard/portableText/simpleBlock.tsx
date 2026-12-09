import {toPlainText} from '@portabletext/react'
import {defineArrayMember, defineField, defineType, type PortableTextPluginsProps} from 'sanity'

import {CalloutPreview} from './components/CalloutPreview'

const myStringType = defineArrayMember({
  type: 'object',
  name: 'test',
  fields: [
    {type: 'string', name: 'mystring', validation: (Rule) => Rule.required()},
    {type: 'string', name: 'otherstring', validation: (Rule) => Rule.required()},
  ],
})

export default defineType({
  name: 'simpleBlock',
  title: 'Simple block',
  type: 'document',
  fields: [
    {
      name: 'title',
      title: 'Title',
      type: 'string',
    },
    {
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {source: 'title'},
    },
    {
      name: 'isMain',
      type: 'boolean',
    },
    {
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
                type: 'object',
                title: 'link',
                fields: [
                  {
                    name: 'url',
                    type: 'url',
                    validation: (Rule) =>
                      Rule.regex(/https:\/\/(www\.|)(portabletext\.org|sanity\.io)\/.*/gi, {
                        name: 'internal url',
                        invert: true,
                      }).warning(
                        `This is not an external link. Consider using internal links instead.`,
                      ),
                  },
                  {
                    name: 'url2',
                    type: 'string',
                  },
                  {
                    name: 'url3',
                    type: 'string',
                  },
                  {
                    name: 'url4',
                    type: 'string',
                  },
                  {
                    name: 'url5',
                    type: 'string',
                  },
                  {
                    name: 'url6',
                    type: 'string',
                  },
                ],
              },
              {
                name: 'internalLink',
                type: 'object',
                title: 'Internal link',
                fields: [
                  {
                    name: 'reference',
                    type: 'reference',
                    to: [{type: 'book'}],
                  },
                  {
                    name: 'reference1',
                    type: 'reference',
                    to: [{type: 'author'}],
                  },
                  {
                    name: 'reference2',
                    type: 'reference',
                    to: [{type: 'author'}],
                  },
                  {
                    name: 'reference3',
                    type: 'reference',
                    to: [{type: 'author'}],
                  },
                ],
              },
            ],
          },
          of: [
            {type: 'image', name: 'image'},
            myStringType,
            {
              type: 'reference',
              name: 'strongAuthorRef',
              title: 'A strong author ref',
              to: {type: 'author'},
            },
          ],
          validation: (Rule) =>
            Rule.custom<any>((block) => {
              const text = toPlainText(block ? [block] : [])
              return text.length === 1 ? 'Please write a longer paragraph.' : true
            }),
          options: {
            spellCheck: true,
          },
        }),
        {
          type: 'image',
          name: 'image',
          options: {
            hotspot: true,
          },
          fields: [{type: 'string', name: 'alt'}],
        },
        {
          type: 'object',
          name: 'callout',
          title: 'Callout',
          components: {
            preview: CalloutPreview,
          },
          fields: [
            {
              type: 'string',
              name: 'title',
              title: 'Title',
            },
            {
              type: 'string',
              name: 'tone',
              title: 'Tone',
              options: {
                list: [
                  {value: 'default', title: 'Default'},
                  {value: 'primary', title: 'Primary'},
                  {value: 'positive', title: 'Positive'},
                  {value: 'caution', title: 'Caution'},
                  {value: 'critical', title: 'Critical'},
                ],
              },
            },
          ],
          preview: {
            select: {
              title: 'title',
              tone: 'tone',
            },
          },
        },
        myStringType,
        {
          name: 'authors',
          type: 'object',
          fields: [
            {
              type: 'array',
              of: [{type: 'reference', to: [{type: 'author'}]}],
              name: 'references',
              validation: (Rule) => Rule.required(),
            },
          ],
        },
        // A canonical table member so the Presentation preview exercises
        // editable Portable Text at container depth (overlays over cell
        // text, focus paths into cells).
        {
          type: 'object',
          name: 'table',
          fields: [
            {type: 'number', name: 'headerRows'},
            {
              type: 'array',
              name: 'rows',
              of: [
                {
                  type: 'object',
                  name: 'row',
                  fields: [
                    {
                      type: 'array',
                      name: 'cells',
                      of: [
                        {
                          type: 'object',
                          name: 'cell',
                          fields: [
                            {
                              type: 'array',
                              name: 'value',
                              of: [{type: 'block'}],
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
      components: {
        portableText: {
          plugins: (props: PortableTextPluginsProps) =>
            props.renderDefault({
              ...props,
              plugins: {
                ...props.plugins,
                table: {enabled: true},
              },
            }),
        },
      },
    },
    {
      name: 'notes',
      type: 'array',
      of: [
        {
          type: 'simpleBlockNote',
        },
      ],
    },

    defineField({
      name: 'slugs',
      title: 'Slugs',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'slug',
        }),
      ],
    }),
    // Rendered as a checkbox list, at the end of the form so it starts below the fold. The
    // Presentation preview binds it by field path: clicking it there scrolls the form to it.
    defineField({
      name: 'categories',
      title: 'Categories',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      options: {
        list: [
          {title: 'News', value: 'news'},
          {title: 'Opinion', value: 'opinion'},
          {title: 'Reviews', value: 'reviews'},
        ],
      },
    }),
  ],
})
