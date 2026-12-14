import {VStack} from '@astryxdesign/core/VStack'
import {type NavbarProps} from 'sanity'

export function StudioNavbar(props: NavbarProps & {testId: string}) {
  const {testId} = props

  return <VStack data-testid={testId}>{props.renderDefault(props)}</VStack>
}
