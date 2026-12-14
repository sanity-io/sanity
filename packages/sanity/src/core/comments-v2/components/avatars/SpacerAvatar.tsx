import {type AvatarSize} from '../../../components/userAvatar/StudioAvatar'
import {spacerAvatar} from './SpacerAvatar.css'

/**
 * This component is used to as a spacer in situations where we want to align
 * components without avatars with components that have avatars.
 */
export function SpacerAvatar({size = 1}: {size?: AvatarSize}) {
  return <div className={spacerAvatar} data-size={size} />
}
