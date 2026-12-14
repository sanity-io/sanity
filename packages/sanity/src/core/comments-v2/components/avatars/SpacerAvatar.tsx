import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {type AvatarSize} from '../../../../ui-kit'
import {spacerAvatar} from './SpacerAvatar.css'

/**
 * This component is used to as a spacer in situations where we want to align
 * components without avatars with components that have avatars.
 */
export function SpacerAvatar(props: ComponentProps<'div'> & {$size?: AvatarSize}) {
  const {$size = 1, className, ...rest} = props
  return <div {...rest} className={clsx(spacerAvatar[$size], className)} />
}
