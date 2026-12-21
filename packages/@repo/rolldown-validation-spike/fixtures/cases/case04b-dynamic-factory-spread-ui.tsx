import {SparklesIcon} from '@sanity/icons/Sparkles'
import {Button} from '@sanity/ui'
import {defineField, defineType} from 'sanity'

function SpreadInput() {
  return <Button text="Spread Input" />
}

// Anti-pattern: UI properties live inside an opaque spread helper instead of inline on defineField
const uiFieldExtras = {
  icon: SparklesIcon,
  components: {input: SpreadInput},
}

export const case04bSchema = defineType({
  name: 'case04bDoc',
  type: 'document',
  fields: [
    defineField({
      name: 'code',
      type: 'string',
      ...uiFieldExtras,
      validation: (Rule) => Rule.required().min(4),
    }),
  ],
})

export default case04bSchema
