import {type StyleXStyles} from '@stylexjs/stylex'
import {type CSSProperties, type ElementType, type ReactElement} from 'react'

import {sx} from '../sx'
import {baseStyles, layoutStyles, splitLayoutProps} from './layout'
import {type StyleXArg} from './responsive'

interface LayoutElementProps {
  as?: ElementType
  xstyle?: StyleXStyles
  className?: string
  style?: CSSProperties
}

/**
 * Renders the element every layout component is: `as` (or `tag`) with the component's own styles,
 * the styles of its layout props, the caller's `xstyle`, and the caller's `className` and `style`
 * merged after them. `data-ui` names the component, as in `@sanity/ui`, and the caller's `data-ui`
 * wins.
 */
export function layoutElement(
  ui: string,
  tag: ElementType,
  base: readonly StyleXArg[],
  props: object,
  gap = false,
): ReactElement {
  const {as, xstyle, className, style, ...others} = props as LayoutElementProps
  const {layout, rest} = splitLayoutProps(others, gap)
  const styles = layoutStyles(layout, [baseStyles.box, ...base])
  styles.push(xstyle)
  const Component = as ?? tag
  return <Component data-ui={ui} {...rest} {...sx(styles, className, style)} />
}
