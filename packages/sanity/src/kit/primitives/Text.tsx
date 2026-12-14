import {type ElementType} from 'react'

import {type KitProps} from './types'
import {typographyElement, type TypographyOwnProps} from './typography'

export type TextOwnProps = TypographyOwnProps
export type TextProps<E extends ElementType = 'div'> = KitProps<TextOwnProps, E>

/**
 * Body text. `size` is 0 to 4. The leading above and below the text is trimmed, so a `Text`
 * lines up with the box around it.
 * @internal
 */
export function Text<E extends ElementType = 'div'>(props: TextProps<E>) {
  return typographyElement({ui: 'Text', family: 'text', tag: 'div', props})
}

export type HeadingOwnProps = TypographyOwnProps
export type HeadingProps<E extends ElementType = 'div'> = KitProps<HeadingOwnProps, E>

/**
 * A heading. `size` is 0 to 5.
 * @internal
 */
export function Heading<E extends ElementType = 'div'>(props: HeadingProps<E>) {
  return typographyElement({ui: 'Heading', family: 'heading', tag: 'div', props})
}

export type LabelOwnProps = TypographyOwnProps
export type LabelProps<E extends ElementType = 'div'> = KitProps<LabelOwnProps, E>

/**
 * Small uppercase text for labels. `size` is 0 to 5.
 * @internal
 */
export function Label<E extends ElementType = 'div'>(props: LabelProps<E>) {
  return typographyElement({ui: 'Label', family: 'label', tag: 'div', props})
}

export type EyebrowOwnProps = TypographyOwnProps
export type EyebrowProps<E extends ElementType = 'span'> = KitProps<EyebrowOwnProps, E>

/** `ui5`'s `Eyebrow`: a small uppercase line above a heading. It shares `Label`'s sizes. */
export function Eyebrow<E extends ElementType = 'span'>(props: EyebrowProps<E>) {
  return typographyElement({ui: 'Eyebrow', family: 'label', tag: 'span', props})
}
