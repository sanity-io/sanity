import {type ElementType, isValidElement, type ReactNode} from 'react'
import {isValidElementType} from 'react-is'

/**
 * Renders an `icon` prop: a ready element, a component type (`AddIcon`) or any other node.
 * @internal
 */
export function renderIcon(icon: ElementType | ReactNode): ReactNode {
  if (icon === null || icon === undefined || typeof icon === 'boolean') return null
  if (typeof icon === 'string' || typeof icon === 'number') return icon
  if (isValidElement(icon)) return icon
  if (isValidElementType(icon)) {
    const Icon = icon
    return <Icon />
  }
  return icon as ReactNode
}
