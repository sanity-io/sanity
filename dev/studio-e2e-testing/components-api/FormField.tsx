import {VStack} from '@astryxdesign/core/VStack'
import {type FieldProps} from 'sanity'

export function FormField(props: FieldProps & {testId: string}) {
  const {testId} = props

  return <VStack data-testid={testId}>{props.renderDefault(props)}</VStack>
}
