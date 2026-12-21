import {SparklesIcon} from '@sanity/icons/Sparkles'
import {Card, Text} from '@sanity/ui'
import {visionTool} from '@sanity/vision'
import {defineConfig, defineField, definePlugin, defineType} from 'sanity'
import {structureTool} from 'sanity/structure'

function PluginWidget() {
  return (
    <Card padding={2}>
      <Text>Plugin Studio Widget</Text>
    </Card>
  )
}

const editorialPlugin = definePlugin({
  name: 'editorial-plugin',
  document: {
    actions: (prev) => prev,
  },
  schema: {
    types: (prev) => [
      ...prev,
      defineType({
        name: 'pluginNote',
        type: 'document',
        icon: SparklesIcon,
        fields: [
          defineField({
            name: 'summary',
            type: 'string',
            components: {input: PluginWidget},
            validation: (Rule) => Rule.required().min(5),
          }),
        ],
      }),
    ],
  },
})

const baseArticle = defineType({
  name: 'configArticle',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
  ],
})

export default defineConfig({
  name: 'editorial',
  projectId: 'demo-proj',
  dataset: 'production',
  icon: SparklesIcon,
  plugins: [
    structureTool({
      structure: (S) => S.list().title('Content'),
    }),
    visionTool(),
    editorialPlugin(),
  ],
  form: {
    components: {
      input: PluginWidget,
    },
  },
  schema: {
    types: [baseArticle],
    templates: (prev) => prev,
  },
})
