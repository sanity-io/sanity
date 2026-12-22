import {Flex, Text} from '@sanity/ui'
import {type NumberInputProps} from 'sanity'

export function RatingInput(props: NumberInputProps) {
  return (
    <Flex align="center" gap={3}>
      <div style={{flex: 1}}>{props.renderDefault(props)}</div>
      <Text size={1}>{'★'.repeat(Math.round(props.value ?? 0))}</Text>
    </Flex>
  )
}
