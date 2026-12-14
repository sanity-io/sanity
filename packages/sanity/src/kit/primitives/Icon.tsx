import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {
  cloneElement,
  isValidElement,
  type ComponentType,
  type CSSProperties,
  type ReactElement,
  type SVGProps,
} from 'react'

import {sx} from '../sx'
import {layoutStyles, splitLayoutProps, type LayoutProps} from './layout'
import {channels} from './layout.styles'
import {addChannel, isResponsiveArray, type Responsive, type StyleXArg} from './responsive'
import {primitiveTokens} from './tokens'
import {iconSize, iconTrim, textTone, textToneMuted} from './tones.styles'
import {type KitOwnProps} from './types'
import {type TextTone} from './typography'

const styles = stylex.create({
  icon: {display: 'block', flexShrink: 0, color: 'var(--card-fg-color)'},
  muted: {color: 'var(--card-muted-fg-color)'},
})

export type IconComponent = ComponentType<Omit<SVGProps<SVGSVGElement>, 'ref'>>

export type IconSize = 0 | 1 | 2 | 3 | 4

export interface IconProps
  extends
    Omit<SVGProps<SVGSVGElement>, 'ref' | 'size' | 'height' | 'width'>,
    KitOwnProps,
    Pick<
      LayoutProps,
      'margin' | 'marginX' | 'marginY' | 'marginTop' | 'marginRight' | 'marginBottom' | 'marginLeft'
    > {
  /** An icon component, such as one from `@sanity/icons`, or an icon element */
  icon: IconComponent | ReactElement<SVGProps<SVGSVGElement>>
  muted?: boolean
  /** An index into the icon sizes: 0 to 4, which are the icon sizes of the text sizes */
  size?: Responsive<number>
  tone?: TextTone
  /** Trims the space around the icon, as `Text` does around text */
  trim?: boolean
  ref?: SVGProps<SVGSVGElement>['ref']
}

const iconPx = (size: number): string =>
  primitiveTokens[`--sanity-font-text-${Math.min(4, Math.max(0, Math.round(size)))}-icon-size`] ??
  '0px'
const asPx = (value: string | number | boolean): string => iconPx(Number(value))

const SIZE_CHANNEL = {
  styles: Object.fromEntries(
    [0, 1, 2, 3, 4].map((size) => [String(size), iconSize[`s${size}` as keyof typeof iconSize]]),
  ),
  dyn: channels.fontSize.dyn,
}

/**
 * An icon sized from the text sizes: `size` 2 is as large as `Text` size 2's line. A `@sanity/icons`
 * component or any SVG element.
 * @internal
 */
export function Icon(props: IconProps) {
  const {icon, size = 2, muted, tone, trim, xstyle, className, style, ...others} = props
  const {layout, rest} = splitLayoutProps(others)
  const all: StyleXArg[] = [styles.icon]
  if (isResponsiveArray(size)) {
    addChannel(all, SIZE_CHANNEL, size, asPx)
    addChannel(all, channels.width, size, asPx)
    addChannel(all, channels.height, size, asPx)
  } else {
    const index = Math.min(4, Math.max(0, Math.round(size)))
    all.push(iconSize[`s${index}` as keyof typeof iconSize])
    if (trim) all.push(iconTrim[`s${index}` as keyof typeof iconTrim])
  }
  if (muted) all.push(styles.muted)
  if (tone && tone !== 'default') {
    all.push(textTone[tone])
    if (muted) all.push(textToneMuted[tone])
  }
  layoutStyles(layout, all)
  all.push(xstyle)

  const label = props['aria-label']
  const elementProps = {
    'data-ui': 'Icon',
    'aria-hidden': label ? undefined : true,
    ...rest,
    ...sx(all, className, style as CSSProperties | undefined),
  }
  if (isValidElement(icon)) return cloneElement(icon, elementProps)
  const Component = icon as IconComponent
  return <Component {...elementProps} />
}
