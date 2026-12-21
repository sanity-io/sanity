import {SparklesIcon} from '@sanity/icons/Sparkles'
import {Button} from '@sanity/ui'
import {defineField, defineType, type SchemaTypeDefinition} from 'sanity'

function FactoryTitleInput() {
  return <Button text="Factory Input" />
}

export function createPrefixedDocumentTypes(prefix: string): SchemaTypeDefinition[] {
  return [
    defineType({
      name: `${prefix}Item`,
      type: 'document',
      icon: SparklesIcon,
      fields: [
        defineField({
          name: 'code',
          type: 'string',
          components: {input: FactoryTitleInput},
          validation: (Rule) => Rule.required().min(4),
        }),
      ],
    }),
  ]
}

export const case04aSchemaTypes = createPrefixedDocumentTypes('catalog')
export default case04aSchemaTypes
