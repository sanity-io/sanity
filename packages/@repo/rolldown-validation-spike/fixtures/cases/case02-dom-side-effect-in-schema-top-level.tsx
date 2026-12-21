import {Card, Text} from '@sanity/ui'
import {defineField, defineType, type StringInputProps} from 'sanity'

// Module-scope DOM side effect inside the schema file itself (NOT inside an imported UI file)
const IS_NARROW_VIEWPORT = window.matchMedia('(max-width: 640px)').matches

function ResponsiveHeadlineInput(props: StringInputProps) {
  return (
    <Card padding={IS_NARROW_VIEWPORT ? 1 : 3}>
      <Text>{props.value}</Text>
    </Card>
  )
}

export const case02Schema = defineType({
  name: 'case02Doc',
  type: 'document',
  fields: [
    defineField({
      name: 'headline',
      type: 'string',
      components: {input: ResponsiveHeadlineInput},
      validation: (Rule) => Rule.required(),
    }),
  ],
})

export default case02Schema
