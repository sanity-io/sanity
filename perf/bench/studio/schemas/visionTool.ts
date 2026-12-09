import {visionTool} from '@sanity/vision'
import {type Config, defineField, defineType} from 'sanity'

/**
 * A workspace whose only tool is Vision, with document types for its queries
 * to return. AI features are off: they call Agent Actions endpoints the
 * mock does not serve.
 */
export const visionToolWorkspace = {
  name: 'vision-tool-bench',
  plugins: [visionTool({defaultApiVersion: '2025-02-19', ai: false})],
  schema: {
    types: [
      defineType({
        name: 'book',
        type: 'document',
        fields: [
          defineField({name: 'title', type: 'string'}),
          defineField({name: 'author', type: 'string'}),
          defineField({name: 'year', type: 'number'}),
        ],
      }),
      defineType({
        name: 'author',
        type: 'document',
        fields: [defineField({name: 'name', type: 'string'})],
      }),
    ],
  },
} satisfies Partial<Config>
