import {clsx} from 'clsx'
import {type ReactNode} from 'react'

import {
  buttonTextWeight,
  textAlign as textAlignClasses,
  textBase,
  textColor,
  textOverflow,
  textWeight as textWeightClasses,
} from './ControlText.css'
import {resolveControlProps} from './resolveControlProps'
import {textSize} from './textSize.css'

/** @internal */
export type ControlTextWeight = 'regular' | 'medium' | 'semibold' | 'bold'

/** @internal */
export interface ControlTextProps {
  align?: 'left' | 'right' | 'center'
  children?: ReactNode
  muted?: boolean
  /** One text size (0-4) per breakpoint */
  size?: number | readonly (number | null | undefined)[]
  textOverflow?: 'ellipsis'
  /** `undefined` uses the button text weight of the theme */
  weight?: ControlTextWeight
}

/**
 * The trimmed text block that controls render their label and their icons in. It renders the
 * `data-ui="Text"` markup of `@sanity/ui` v4 `Text`, so selectors that reach into a button's
 * `[data-ui='Text']` keep working.
 * @internal
 */
export function ControlText(props: ControlTextProps) {
  const {align, children, muted, size = 1, textOverflow: overflow, weight} = props
  const {className} = resolveControlProps({fontSize: size}, {fontSize: textSize})

  return (
    <span
      data-ui="Text"
      className={clsx(
        textBase,
        className,
        weight ? textWeightClasses[weight] : buttonTextWeight,
        muted ? textColor.muted : textColor.fg,
        align && textAlignClasses[align],
      )}
    >
      {typeof children === 'string' && overflow === 'ellipsis' ? (
        <span>
          <span className={textOverflow}>{children}</span>
        </span>
      ) : (
        <span>{children}</span>
      )}
    </span>
  )
}
