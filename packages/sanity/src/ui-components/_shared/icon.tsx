import {Icon, type IconProps} from '@astryxdesign/core/Icon'
import {type ElementType, isValidElement, type ReactNode} from 'react'

/** What `@sanity/ui` 4 took as an icon: a component, or an element that is already rendered. */
export type IconLike = ElementType | ReactNode

/**
 * Renders an icon prop: an element or other node as it is, a component (such as one from
 * `@sanity/icons`) through Astryx's `Icon`, so it takes the size of the control it sits in.
 */
export function renderIcon(icon: IconLike, props?: Partial<IconProps>): ReactNode {
  if (icon === undefined || icon === null || icon === false) return null
  if (isValidElement(icon) || typeof icon === 'string' || typeof icon === 'number') return icon
  return <Icon {...props} icon={icon as IconProps['icon']} />
}
