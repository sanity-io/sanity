import {clsx} from 'clsx'
import {
  Children,
  cloneElement,
  type ComponentPropsWithRef,
  isValidElement,
  type ReactNode,
} from 'react'

import {type Responsive} from '../../props'
import {resolveKitProps} from '../../typography/resolveKitProps'
import {type AvatarSize} from '../Avatar/Avatar'
import {AvatarCounter} from '../AvatarCounter/AvatarCounter'
import {avatarDistance} from '../avatarSize.css'
import {stack} from './AvatarStack.css'

const defs = {size: avatarDistance}

/** @public */
export interface AvatarStackProps extends Omit<ComponentPropsWithRef<'div'>, 'as' | 'children'> {
  children: ReactNode
  /** How many avatars the stack shows, counting the counter that stands in for the rest */
  maxLength?: number
  size?: Responsive<AvatarSize>
  /** @deprecated No longer supported */
  tone?: never
}

/**
 * Avatars that overlap. When there are more than `maxLength`, an `AvatarCounter` stands in for the
 * first ones.
 * @public
 */
export function AvatarStack({
  children: childrenProp,
  maxLength: maxLengthProp = 4,
  size = 1,
  ...props
}: AvatarStackProps) {
  const {className, rest, style} = resolveKitProps({...props, size}, defs)
  const sizes = Array.isArray(size) ? size : [size]
  const children = Children.toArray(childrenProp).filter(isValidElement)
  const maxLength = Math.max(maxLengthProp, 0)
  const len = children.length
  const extraCount = len - (maxLength - 1)
  const visibleChildren = extraCount > 1 ? children.slice(extraCount, len) : children

  return (
    <div
      data-ui="AvatarStack"
      data-size={sizes.join(',')}
      {...rest}
      className={clsx(stack, className)}
      style={style}
    >
      {len === 0 && (
        <div>
          <AvatarCounter count={len} size={size} />
        </div>
      )}
      {len !== 0 && extraCount > 1 && (
        <div>
          <AvatarCounter count={extraCount} size={size} />
        </div>
      )}
      {visibleChildren.map((child, childIndex) => (
        // oxlint-disable-next-line react/no-array-index-key -- the children carry no stable key
        <div key={childIndex}>
          {cloneElement(child as React.ReactElement<{size?: unknown}>, {size})}
        </div>
      ))}
    </div>
  )
}
