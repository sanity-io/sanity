import {type ToolMenuProps} from 'sanity'
import {VStack} from '@sanity/ui'

export function StudioToolMenu(props: ToolMenuProps & {testId: string}) {
  const {testId} = props

  return <VStack data-testid={testId}>{props.renderDefault(props)}</VStack>
}
