import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {UserIcon} from '@sanity/icons/User'
import {type User} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'

import {type AvatarSize, Icon} from '../../../kit'
import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {AvatarSkeleton, UserAvatar} from '../../components/userAvatar/UserAvatar'
import {useUser} from '../../store/user/hooks'

const styles = stylex.create({
  root: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
  },
  size0: {
    minHeight: primitives['--sanity-size-avatar-0'],
    minWidth: primitives['--sanity-size-avatar-0'],
  },
  size1: {
    minHeight: primitives['--sanity-size-avatar-1'],
    minWidth: primitives['--sanity-size-avatar-1'],
  },
  size2: {
    minHeight: primitives['--sanity-size-avatar-2'],
    minWidth: primitives['--sanity-size-avatar-2'],
  },
  size3: {
    minHeight: primitives['--sanity-size-avatar-3'],
    minWidth: primitives['--sanity-size-avatar-3'],
  },
  border: {
    boxShadow: 'inset 0 0 0 1px var(--card-border-color)',
  },
  removeBg: {
    '--card-avatar-gray-bg-color': 'transparent',
  },
})

const SIZE_STYLES = [styles.size0, styles.size1, styles.size2, styles.size3] as const

function AvatarRoot(props: {
  size: AvatarSize
  border?: boolean
  removeBg?: boolean
  children: React.ReactNode
}) {
  const {size, border, removeBg, children} = props
  return (
    <div
      {...stylex.props(
        styles.root,
        SIZE_STYLES[size],
        border && styles.border,
        removeBg && styles.removeBg,
      )}
    >
      {children}
    </div>
  )
}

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
      <AvatarRoot size={size} border={border}>
        <Icon icon={UserIcon} size={size} muted />
      </AvatarRoot>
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
      <AvatarRoot size={size} removeBg={!!loadedUser?.imageUrl}>
        <UserAvatar
          user={loadedUser}
          size={size}
          {...(loadedUser?.imageUrl ? {color: undefined} : {})}
          {...(props.withTooltip ? {title: null} : {})}
        />
      </AvatarRoot>
    </Tooltip>
  )
}
