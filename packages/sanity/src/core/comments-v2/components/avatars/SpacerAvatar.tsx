import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {type AvatarSize} from '../../../../kit'

const styles = stylex.create({
  size0: {minWidth: primitives['--sanity-size-avatar-0']},
  size1: {minWidth: primitives['--sanity-size-avatar-1']},
  size2: {minWidth: primitives['--sanity-size-avatar-2']},
  size3: {minWidth: primitives['--sanity-size-avatar-3']},
})

const SIZE_STYLES = [styles.size0, styles.size1, styles.size2, styles.size3] as const

/**
 * This component is used to as a spacer in situations where we want to align
 * components without avatars with components that have avatars.
 */
export function SpacerAvatar(props: {size?: AvatarSize}) {
  const {size = 1} = props

  return <div {...stylex.props(SIZE_STYLES[size] ?? styles.size1)} />
}
