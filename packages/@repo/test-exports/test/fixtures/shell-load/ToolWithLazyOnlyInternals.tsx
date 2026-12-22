import {ChangeIndicatorsTracker} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

export default function ToolWithLazyOnlyInternals() {
  return <ChangeIndicatorsTracker>{null}</ChangeIndicatorsTracker>
}
