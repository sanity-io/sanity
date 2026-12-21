import {Card, Text} from '@sanity/ui'
import {defineField, defineType} from 'sanity'

export function BarrelExportedCustomInput() {
  return (
    <Card padding={2}>
      <Text>Exported UI Component Inside Barrel Schema</Text>
    </Card>
  )
}

export const barrelArticle = defineType({
  name: 'barrelArticle',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      components: {input: BarrelExportedCustomInput},
      validation: (Rule) => Rule.required().min(3),
    }),
  ],
})
