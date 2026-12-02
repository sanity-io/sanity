import {visionTool} from '@sanity/vision'
import {type Config} from 'sanity'

/**
 * A workspace whose only tool is the Vision tool, with no schema types:
 * the page is the tool's own chrome (header, query and params editors, result
 * pane, saved queries). Customization build only, so the pristine dist never
 * carries it.
 */
export const visionToolWorkspace = {
  name: 'vision-tool-bench',
  plugins: [visionTool()],
  schema: {types: []},
} satisfies Partial<Config>
