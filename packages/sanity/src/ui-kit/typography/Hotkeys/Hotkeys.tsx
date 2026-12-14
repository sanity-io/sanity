import {clsx} from 'clsx'
import {type ComponentPropsWithRef} from 'react'

import {gapDefs, type Radius, type Responsive, type Space} from '../../props'
import {KBD} from '../KBD/KBD'
import {resolveKitProps} from '../resolveKitProps'
import {type TextSize} from '../types'
import {defaultGap, hotkeys} from './Hotkeys.css'

const defs = {gap: gapDefs.gap}

/** @public */
export interface HotkeysProps extends Omit<ComponentPropsWithRef<'kbd'>, 'children'> {
  /** The keys of the shortcut, in order. Each renders as a `KBD`. */
  keys?: string[]
  fontSize?: Responsive<TextSize>
  /** Defaults to half a step of the space scale */
  gap?: Responsive<Space>
  padding?: Responsive<Space>
  radius?: Responsive<Radius>
}

/**
 * Represent a keyboard shortcut with semantic `<kbd>` elements.
 * @public
 */
export function Hotkeys({fontSize, gap, keys, padding, radius, className, ...props}: HotkeysProps) {
  if (!keys || keys.length === 0) return null

  const resolved = resolveKitProps({gap}, defs)

  return (
    <kbd
      data-ui="Hotkeys"
      {...props}
      className={clsx(hotkeys, gap === undefined && defaultGap, resolved.className, className)}
      style={{...resolved.style, ...props.style}}
    >
      {keys.map((key, index) => (
        <KBD key={`${index}-${key}`} fontSize={fontSize} padding={padding} radius={radius}>
          {key}
        </KBD>
      ))}
    </kbd>
  )
}
