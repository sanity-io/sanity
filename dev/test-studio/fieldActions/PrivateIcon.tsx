import {Icon} from '@astryxdesign/core/Icon'
import {Tooltip} from '@astryxdesign/core/Tooltip'
import {LockIcon} from '@sanity/icons/Lock'

export function PrivateIcon() {
  return (
    <Tooltip content="Only visible to you" placement="above">
      <Icon icon={LockIcon} />
    </Tooltip>
  )
}
