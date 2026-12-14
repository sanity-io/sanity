import {Avatar} from '@astryxdesign/core/Avatar'
import {type User} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'

import {type AvatarSize, type AvatarStatus} from '../../../components/userAvatar/UserAvatar'

const ASTRYX_SIZES = {0: 20, 1: 24, 2: 32, 3: 48} as const

const styles = stylex.create({
  inactive: {
    opacity: 0.5,
  },
})

interface CommentsAvatarProps {
  size?: AvatarSize
  status?: AvatarStatus
  user: User | undefined | null
}

export function CommentsAvatar(props: CommentsAvatarProps) {
  const {size = 1, status, user} = props

  return (
    <Avatar
      // Astryx's avatar has no `title` prop, but passes it on to its element
      {...{title: user?.displayName}}
      data-ui="Avatar"
      name={user?.displayName}
      size={ASTRYX_SIZES[size] ?? ASTRYX_SIZES[1]}
      src={user?.imageUrl}
      tooltip={false}
      xstyle={status === 'inactive' ? styles.inactive : undefined}
    />
  )
}
