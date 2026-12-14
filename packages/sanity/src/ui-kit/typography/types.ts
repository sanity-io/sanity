import {type ComponentPropsWithRef, type ElementType, type ReactNode} from 'react'

import {type MarginProps, type Responsive} from '../props'

/**
 * An element type, its own props, and the props of the element it renders (`as`).
 * @internal
 */
export type Polymorphic<Own, E extends ElementType> = Own & {
  /** HTML element or component to render */
  as?: E
  children?: ReactNode
} & Omit<ComponentPropsWithRef<E>, keyof Own | 'as' | 'children'>

/** @public */
export type TextSize = 0 | 1 | 2 | 3 | 4
/** @public */
export type HeadingSize = 0 | 1 | 2 | 3 | 4 | 5
/** @public */
export type LabelSize = 0 | 1 | 2 | 3 | 4 | 5
/** @public */
export type EyebrowSize = LabelSize
/** @public */
export type CodeSize = 0 | 1 | 2 | 3 | 4
/** @public */
export type IconSize = 0 | 1 | 2 | 3 | 4

/** @public */
export type FontWeight = 'regular' | 'medium' | 'semibold' | 'bold'

/** @public */
export type TextAlign = 'left' | 'right' | 'center' | 'justify' | 'initial'

/**
 * The tone of text and icons: the foreground colors of the surface of that tone.
 * @public
 */
export type Tone = 'neutral' | 'positive' | 'suggest' | 'caution' | 'critical'

/** What `Text`, `Heading`, `Label` and `Eyebrow` share. @public */
export interface TypographyProps extends MarginProps {
  /** Colors the text with the accent color of the nearest Card (v4 `accent`) */
  accent?: boolean
  align?: Responsive<TextAlign>
  /** Colors the text with the muted color of the nearest Card */
  muted?: boolean
  tone?: Tone
  /** Trims the space above the cap height and below the baseline */
  trim?: boolean
  /**
   * Number of lines to truncate to: `1` shows an ellipsis, more clamps the line count.
   */
  truncate?: number
  /** v4 spelling of `truncate={1}` */
  textOverflow?: 'ellipsis'
}
