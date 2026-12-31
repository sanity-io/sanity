import {type StringInputProps} from 'sanity'
import {Text, VStack} from 'ui5'

/** Studio UI in the same schema file as the rules, to show that it stays out of their bundle. */
export function ArticleTitleInput(props: StringInputProps) {
  return (
    <VStack gap={2}>
      {props.renderDefault(props)}
      <Text as="div" muted size={1} trim>
        {props.value?.length ?? 0} characters
      </Text>
    </VStack>
  )
}
