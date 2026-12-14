import * as stylex from '@stylexjs/stylex'

import {type AvatarSize} from '../../../components/userAvatar/UserAvatar'

/** The pixel width of each avatar size: the size `CommentsAvatar` renders it at. */
const AVATAR_WIDTHS = {0: 20, 1: 24, 2: 32, 3: 48} as const

/** The pixel size `CommentsAvatar` renders an avatar of this size at. */
export function getAvatarPx(size: AvatarSize): number {
  return AVATAR_WIDTHS[size] ?? AVATAR_WIDTHS[1]
}

const styles = stylex.create({
  root: (width: number) => ({
    minWidth: `${width}px`,
  }),
})

/**
 * This component is used to as a spacer in situations where we want to align
 * components without avatars with components that have avatars.
 */
export function SpacerAvatar(props: {size?: AvatarSize}) {
  const {size = 1} = props

  return <div {...stylex.props(styles.root(getAvatarPx(size)))} />
}
