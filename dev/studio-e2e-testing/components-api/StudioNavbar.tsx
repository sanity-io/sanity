import {type NavbarProps} from 'sanity'
import {VStack} from '@sanity/ui'

export function StudioNavbar(props: NavbarProps & {testId: string}) {
  const {testId} = props

  return <VStack data-testid={testId}>{props.renderDefault(props)}</VStack>
}
