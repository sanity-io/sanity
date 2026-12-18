import {RhombusFilledIcon} from '@sanity/icons/RhombusFilled'
import {clsx} from 'clsx/lite'
import {type HTMLAttributes, type RefAttributes, type SVGProps} from 'react'

import {inlineSize, rowSize, variantMark} from './VariantMark.css'

/**
 * `RhombusFilledIcon` draws into a 25-unit box with a margin around the glyph. This viewBox crops
 * the box to the glyph, tip to tip, so the mark's width is the drawn width and the studio's sizes
 * (8px inline, 9.2px in a row) are the diamond's own. The rounded tips sit at 4.914 and 20.086
 * (the curve between the corner points at 5.207 and their controls at 4.817), so the glyph is
 * 15.172 units across.
 */
const FILLED_VIEW_BOX = '4.914 4.914 15.172 15.172'

/**
 * The outline is drawn here, not taken from `@sanity/icons`: `RhombusOutlineIcon` is a different
 * drawing (one stroke with round joins), and no stroke width makes it match the studio's ring at
 * 8px and 9.2px. This is the ring, cropped to its painted edge.
 */
function OutlineGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="7.73 7.73 9.54 9.54" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        d="M12.6093 7.89167C12.6342 7.89773 12.6593 7.90569 12.6835 7.91609L12.7538 7.95417L12.7607 7.95906L12.7665 7.96394L12.8154 8.00398L12.8212 8.00788L12.8261 8.01374L16.9863 12.1739C17.0078 12.1955 17.0284 12.2189 17.0458 12.2452C17.08 12.2968 17.102 12.3542 17.1132 12.4122C17.1244 12.4702 17.1244 12.53 17.1132 12.588C17.102 12.6459 17.0797 12.7026 17.0458 12.754C17.0283 12.7805 17.0079 12.8046 16.9863 12.8262L12.8261 16.9864C12.6457 17.1666 12.3541 17.1667 12.1738 16.9864L8.0136 12.8262C7.83335 12.6459 7.83335 12.3543 8.0136 12.1739L12.1738 8.01374C12.2923 7.89524 12.4585 7.85506 12.6093 7.89167ZM8.99211 12.4991L12.4999 16.0069L16.0068 12.4991L12.4999 8.99226L8.99211 12.4991Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="0.3"
      />
    </svg>
  )
}

/** @internal */
export interface VariantMarkProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'>, RefAttributes<HTMLSpanElement> {
  /**
   * `inline` (8px, tip to tip) sits beside text in chips, pills and badges.
   * `row` (9.2px) leads a menu or list row.
   *
   * @defaultValue 'inline'
   */
  size?: 'inline' | 'row'
  /**
   * `filled` is a variant; `outline` is a variant the document has no version in.
   *
   * @defaultValue 'filled'
   */
  fill?: 'filled' | 'outline'
}

/**
 * The variant diamond at the studio's sizes, in the variant colour: the `@sanity/icons` rhombus,
 * or the studio's own ring for `fill="outline"`.
 * Decorative (`aria-hidden`) unless it is given an accessible name.
 *
 * @internal
 */
export function VariantMark(props: VariantMarkProps) {
  const {className, fill = 'filled', ref, size = 'inline', ...rest} = props
  const named = rest['aria-label'] !== undefined || rest['aria-labelledby'] !== undefined
  // The glyph opts out of the `[data-sanity-icon]` rules of buttons and menu items, which would
  // repaint it; the mark owns its colour.
  const glyph = {'data-sanity-icon': undefined, 'focusable': false} as const

  return (
    <span
      aria-hidden={named ? undefined : true}
      {...rest}
      className={clsx(variantMark, size === 'row' ? rowSize : inlineSize, className)}
      data-fill={fill}
      data-size={size}
      data-ui="VariantMark"
      ref={ref}
    >
      {fill === 'outline' ? (
        <OutlineGlyph focusable={false} />
      ) : (
        <RhombusFilledIcon {...glyph} viewBox={FILLED_VIEW_BOX} />
      )}
    </span>
  )
}
