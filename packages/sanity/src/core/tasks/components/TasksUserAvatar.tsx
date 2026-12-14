import {Icon} from '@astryxdesign/core/Icon'
import {UserIcon} from '@sanity/icons/User'
import {type User} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'

import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {type AvatarSize, AvatarSkeleton, UserAvatar} from '../../components/userAvatar/UserAvatar'
import {useUser} from '../../store/user/hooks'

const AVATAR_PX = {0: 19, 1: 25, 2: 33, 3: 49} as const
const ICON_SIZES = {0: 'sm', 1: 'sm', 2: 'md', 3: 'lg'} as const

const styles = stylex.create({
  root: {
    alignItems: 'center',
    borderRadius: '50%',
    display: 'flex',
    justifyContent: 'center',
  },
  border: {
    boxShadow: 'inset 0 0 0 1px var(--card-border-color)',
  },
  removeBg: {
    '--card-avatar-gray-bg-color': 'transparent',
  },
  size: (px: number) => ({
    minHeight: px,
    minWidth: px,
  }),
})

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
      <div {...stylex.props(styles.root, styles.size(AVATAR_PX[size]), border && styles.border)}>
        <Icon color="secondary" icon={UserIcon} size={ICON_SIZES[size]} />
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
        {...stylex.props(
          styles.root,
          styles.size(AVATAR_PX[size]),
          !!loadedUser?.imageUrl && styles.removeBg,
        )}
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
