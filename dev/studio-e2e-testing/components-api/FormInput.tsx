import {VStack} from '@astryxdesign/core/VStack'
import {type InputProps} from 'sanity'

export function FormInput(props: InputProps & {testId: string}) {
  const {testId} = props

  if (props.id === 'root') return props.renderDefault(props)

  return <VStack data-testid={testId}>{props.renderDefault(props)}</VStack>
}
