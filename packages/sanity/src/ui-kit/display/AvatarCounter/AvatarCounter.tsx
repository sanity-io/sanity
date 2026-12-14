import {clsx} from 'clsx'
import {type ComponentPropsWithRef} from 'react'

import {type Responsive} from '../../props'
import {Label} from '../../typography/Label/Label'
import {resolveKitProps} from '../../typography/resolveKitProps'
import {type AvatarSize} from '../Avatar/Avatar'
import {avatarSize} from '../avatarSize.css'
import {counter} from './AvatarCounter.css'

const defs = {size: avatarSize}

/** @public */
export interface AvatarCounterProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  count: number
  size?: Responsive<AvatarSize>
  /** @deprecated No longer supported */
  tone?: never
}

function labelSize(size: AvatarSize): 0 | 1 | 3 | 5 {
  return size === 1 ? 1 : size === 2 ? 3 : size === 3 ? 5 : 0
}

/**
 * The number of people or agents a group has that its avatars do not show.
 * @public
 */
export function AvatarCounter({count, size = 1, ...props}: AvatarCounterProps) {
  const {className, rest, style} = resolveKitProps({...props, size}, defs)
  const sizes = Array.isArray(size) ? size : [size]

  return (
    <div
      data-ui="AvatarCounter"
      data-size={sizes.join(',')}
      {...rest}
      className={clsx(counter, className)}
      style={style}
    >
      <Label as="span" size={sizes.map(labelSize)} weight="medium">
        {count}
      </Label>
    </div>
  )
}
