import {Stack, Text} from '@sanity/ui'
import {type StringInputProps} from 'sanity'

export function HeadlineInput(props: StringInputProps) {
  const length = props.value?.length ?? 0
  return (
    <Stack gap={2}>
      {props.renderDefault(props)}
      <Text muted size={1}>
        {length}/80
      </Text>
    </Stack>
  )
}
