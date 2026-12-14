import {type SchemaType} from '@sanity/types'
import {Text, Box} from '@sanity/ui'

export function LanguageFilter(props: {schemaType: SchemaType}) {
  return (
    <Box tone="default" border padding={3} radius={2}>
      <div style={{margin: -1}}>
        <Text size={2} as="div" trim={true}>
          LanguageFilter: {props.schemaType.name}
        </Text>
      </div>
    </Box>
  )
}
