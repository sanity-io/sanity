import {UserIcon} from '@sanity/icons/User'
import {type User} from '@sanity/types'
import {Icon} from '@sanity/ui'

import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {type AvatarSize, AvatarSkeleton, UserAvatar} from '../../components/userAvatar/UserAvatar'
import {useUser} from '../../store/user/hooks'
import {avatarRoot} from './TasksUserAvatar.css'

export function TasksUserAvatar(props: {
  user?: User
  size?: AvatarSize
  border?: boolean
  withTooltip?: boolean
}) {
  const {user, size = 0, border = true} = props
  const [loadedUser, loading] = useUser(user?.id || '')

  if (loading) {
    return <AvatarSkeleton $size={size} animated />
  }

  if (!user || !loadedUser) {
    return (
      <div className={avatarRoot} data-border={border ? '' : undefined} data-size={size}>
        <Icon icon={UserIcon} size={size} muted />
      </div>
    )
  }

  return (
    <Tooltip
      content={loadedUser.displayName}
      disabled={!props.withTooltip}
      portal
      fallbackPlacements={['top', 'top-start']}
      placement="top-end"
    >
      <div
        className={avatarRoot}
        data-remove-bg={loadedUser?.imageUrl ? '' : undefined}
        data-size={size}
      >
        <UserAvatar
          user={loadedUser}
          size={size}
          {...(loadedUser?.imageUrl ? {color: undefined} : {})}
          {...(props.withTooltip ? {title: null} : {})}
        />
      </div>
    </Tooltip>
  )
}
