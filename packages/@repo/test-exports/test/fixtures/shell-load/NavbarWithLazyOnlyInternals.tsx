import {type NavbarProps} from 'sanity'
import {ChangeIndicatorsTracker} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

export function NavbarWithLazyOnlyInternals(props: NavbarProps) {
  return <ChangeIndicatorsTracker>{props.renderDefault(props)}</ChangeIndicatorsTracker>
}
