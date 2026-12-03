import {visionTool} from '@sanity/vision'
import {type Config, defineField, defineType} from 'sanity'

/**
 * A workspace whose only tool is the Vision tool, with one document type for
 * its query to return: the page is the tool's own chrome (header, query and
 * params editors, result pane, saved queries).
 */
export const visionToolWorkspace = {
  name: 'vision-tool-bench',
  // Pinned: the default is today's date, which would change the request every day
  plugins: [visionTool({defaultApiVersion: '2025-02-19'})],
  schema: {
    types: [
      defineType({
        name: 'author',
        type: 'document',
        fields: [defineField({name: 'name', type: 'string'})],
      }),
    ],
  },
} satisfies Partial<Config>
