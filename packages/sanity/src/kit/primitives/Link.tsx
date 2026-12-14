import * as stylex from '@stylexjs/stylex'
import {type ComponentProps, type CSSProperties, type ElementType} from 'react'

import {sx} from '../sx'
import {type KitOwnProps, type KitProps} from './types'

const styles = stylex.create({
  link: {color: 'inherit', textDecoration: 'none'},
  underlined: {textDecoration: 'underline'},
  hidden: {
    position: 'absolute',
    width: 1,
    height: 1,
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
  },
})

export interface LinkProps extends KitOwnProps, Omit<ComponentProps<'a'>, 'ref'> {
  /** Opens in a new tab, without giving the page the opener */
  openInNewTab?: boolean
  underlined?: boolean
  ref?: ComponentProps<'a'>['ref']
}

/**
 * `ui5`'s `Link`: an anchor in the colour of the text around it, underlined unless `underlined={false}`.
 * @internal
 */
export function Link(props: LinkProps) {
  const {underlined = true, openInNewTab, xstyle, className, style, ...rest} = props
  return (
    <a
      data-ui="Link"
      {...(openInNewTab ? {target: '_blank', rel: 'noopener noreferrer'} : {})}
      {...rest}
      {...sx([styles.link, underlined && styles.underlined, xstyle], className, style)}
    />
  )
}

export interface VisuallyHiddenOwnProps extends KitOwnProps {}

export type VisuallyHiddenProps<E extends ElementType = 'span'> = KitProps<
  VisuallyHiddenOwnProps,
  E
>

/**
 * Text for assistive technology only: out of the layout and off the screen, but still read.
 * @internal
 */
export function VisuallyHidden<E extends ElementType = 'span'>(props: VisuallyHiddenProps<E>) {
  const {as, xstyle, className, style, ...rest} = props as VisuallyHiddenOwnProps & {
    as?: ElementType
    className?: string
    style?: CSSProperties
  }
  const Component = as ?? 'span'
  return (
    <Component
      data-ui="VisuallyHidden"
      {...rest}
      {...sx([styles.hidden, xstyle], className, style)}
    />
  )
}
