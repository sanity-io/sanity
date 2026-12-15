import {clsx} from 'clsx'
import {type ComponentPropsWithRef} from 'react'

import {
  paddingDefs,
  type PaddingProps,
  type Radius,
  type Responsive,
  shapeDefs,
  resolveProps,
} from '../../props'
import {Text} from '../Text/Text'
import {type TextSize} from '../types'
import {kbd, label, padded} from './KBD.css'

const defs = {radius: shapeDefs.radius, ...paddingDefs}

/** @public */
export interface KBDProps
  extends Omit<ComponentPropsWithRef<'kbd'>, 'children'>, Pick<PaddingProps, 'padding'> {
  /** The label of the key: `children`, or `text` as in `ui5` */
  children?: string
  text?: string
  fontSize?: Responsive<TextSize>
  radius?: Responsive<Radius>
}

/**
 * A single key of a keyboard shortcut.
 * @public
 */
export function KBD({children, fontSize = 0, padding = 1, radius = 2, text, ...props}: KBDProps) {
  const {className, rest, style} = resolveProps({...props, radius}, defs)
  const paddedProps = resolveProps({padding}, defs)

  return (
    <kbd data-ui="KBD" {...rest} className={clsx(kbd, className)} style={style}>
      <span className={clsx(padded, paddedProps.className)} style={paddedProps.style}>
        <Text as="span" className={label} size={fontSize} trim weight="semibold">
          {children ?? text}
        </Text>
      </span>
    </kbd>
  )
}
