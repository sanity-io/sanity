import {Card} from '@astryxdesign/core/Card'
import {Text} from '@astryxdesign/core/Text'
import {type SchemaType} from '@sanity/types'

export function LanguageFilter(props: {schemaType: SchemaType}) {
  return (
    <Card padding={3}>
      <Text as="div">LanguageFilter: {props.schemaType.name}</Text>
    </Card>
  )
}
