import {clsx} from 'clsx'
import {type CSSProperties, type ElementType, type ReactElement, type Ref} from 'react'

import {type PropDefs, resolveProps} from '../../props'

interface LayoutProps {
  as?: ElementType
  ref?: Ref<unknown>
  className?: string
  style?: CSSProperties
  [prop: string]: unknown
}

/**
 * Renders the element of a box-like component: `data-as` and `data-ui` like v4 (a `data-ui` in the
 * props wins, which is how `VStack` names itself), the layout props as classes and custom
 * properties, and `className` and `style` merged.
 */
export function renderLayout(
  dataUi: string,
  baseClassName: string,
  props: LayoutProps,
  defs: PropDefs,
): ReactElement {
  const {as, ref, ...other} = props
  const Component: ElementType = as ?? 'div'
  const {className, style, rest} = resolveProps(other, defs)

  return (
    <Component
      data-as={typeof as === 'string' ? as : undefined}
      data-ui={dataUi}
      {...rest}
      ref={ref}
      className={clsx(baseClassName, className)}
      style={style}
    />
  )
}
