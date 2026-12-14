import {VStack} from '@astryxdesign/core/VStack'
import {type ToolMenuProps} from 'sanity'

export function StudioToolMenu(props: ToolMenuProps & {testId: string}) {
  const {testId} = props

  return <VStack data-testid={testId}>{props.renderDefault(props)}</VStack>
}
