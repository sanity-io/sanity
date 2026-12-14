import {clsx} from 'clsx'
import {
  cloneElement,
  type ComponentProps,
  type ComponentType,
  isValidElement,
  type ReactElement,
  type SVGProps,
} from 'react'

import {marginDefs, type MarginProps, type Responsive} from '../../props'
import {type IconSize, type Tone} from '../../typography'
import {iconSize} from '../../typography/iconSize.css'
import {resolveKitProps} from '../../typography/resolveKitProps'
import {color, tone as toneClasses} from '../../typography/typography.css'
import {container, icon as iconClass, trim as trimClass} from './Icon.css'

const sizeDefs = {size: iconSize}

/** @public */
export type IconComponent = ComponentType<Omit<SVGProps<SVGSVGElement>, 'ref'>>

/** @public */
export interface IconProps extends ComponentProps<'svg'>, MarginProps {
  /** The icon to render: a component of `@sanity/icons`, or an element of one */
  icon: IconComponent | ReactElement<SVGProps<SVGSVGElement>>
  /** Colors the icon with the muted color of the nearest Card */
  muted?: boolean
  size?: Responsive<IconSize>
  tone?: Tone
  /** Removes the icon's built-in padding: its height equals that of trimmed text of the same size */
  trim?: boolean
}

/**
 * Renders an icon of `@sanity/icons`, sized on the text scale. A trimmed icon with margins sits in
 * a `span` that carries the margins, because the trim is itself a margin.
 * @public
 */
export function Icon({
  className: classNameProp,
  icon,
  muted,
  size = 2,
  style: styleProp,
  tone,
  trim,
  ...props
}: IconProps) {
  const iconElement = isValidElement<SVGProps<SVGSVGElement>>(icon) ? icon : null
  const label = props['aria-label'] || iconElement?.props['aria-label']
  const hasMargin = Object.keys(props).some(
    (key) => key.startsWith('margin') && props[key as keyof MarginProps] != null,
  )
  const wrapped = Boolean(trim) && hasMargin

  // The margins go on the element that is not trimmed: the svg, or the span around it
  const margins = resolveKitProps(wrapped ? marginsOf(props) : {}, marginDefs)
  const svg = resolveKitProps(
    {
      ...(wrapped ? withoutMargins(props) : props),
      className: classNameProp,
      size,
      style: styleProp,
    },
    wrapped ? sizeDefs : {...sizeDefs, ...marginDefs},
  )

  const data = {
    'data-ui': 'Icon',
    'data-size': Array.isArray(size) ? size.join(',') : String(size),
    'data-tone': tone,
    'data-muted': muted ? '' : undefined,
    'data-trim': trim ? '' : undefined,
  }
  const svgProps = {
    ...(wrapped ? {} : data),
    ...svg.rest,
    'aria-hidden': label ? undefined : true,
    'className': clsx(
      iconClass,
      muted ? color.muted : color.fg,
      tone && toneClasses[tone],
      trim && trimClass,
      iconElement?.props.className,
      svg.className,
    ),
    'style': {...iconElement?.props.style, ...svg.style},
  }
  const IconElement = icon as IconComponent
  const element = iconElement ? cloneElement(iconElement, svgProps) : <IconElement {...svgProps} />

  if (!wrapped) return element

  return (
    <span {...data} className={clsx(container, margins.className)}>
      {element}
    </span>
  )
}

const MARGIN_KEYS = new Set([
  'margin',
  'marginX',
  'marginY',
  'marginTop',
  'marginRight',
  'marginBottom',
  'marginLeft',
])

function marginsOf(props: object): Record<string, unknown> {
  return Object.fromEntries(Object.entries(props).filter(([key]) => MARGIN_KEYS.has(key)))
}

function withoutMargins(props: object): Record<string, unknown> {
  return Object.fromEntries(Object.entries(props).filter(([key]) => !MARGIN_KEYS.has(key)))
}
