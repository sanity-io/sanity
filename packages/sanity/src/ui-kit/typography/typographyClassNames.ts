import {clsx} from 'clsx'
import {type CSSProperties} from 'react'

import {marginDefs, textAlignDefs} from '../props'
import {type PropDefs, type UnionClassMap} from '../props/resolve'
import {resolveKitProps} from './resolveKitProps'
import {type FontWeight, type TypographyProps} from './types'
import {
  color as colorClasses,
  tone as toneClasses,
  trim as trimClass,
  truncateClamp,
  truncateLine,
} from './typography.css'

/** What a text component fixes: its font, its size classes, its weights and its default color. */
interface Family {
  base: string
  sizes: UnionClassMap
  weights: Record<FontWeight, string>
  weight: FontWeight
  /** The color a text has when neither `muted` nor `accent` is set: `inherit` sets none */
  color?: keyof typeof colorClasses | 'inherit'
}

interface Input extends TypographyProps {
  className?: string
  size?: unknown
  style?: CSSProperties
  weight?: FontWeight
}

/** Extra data attributes a text renders, so tests and selectors can read what was asked for */
export type TypographyData = Record<`data-${string}`, string | undefined>

function toData(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined
  return Array.isArray(value) ? value.join(',') : String(value)
}

/** `size`, `align` and the margins are responsive: each maps to one class per breakpoint */
export function defineDefs(sizes: UnionClassMap): PropDefs {
  return {size: sizes, textAlign: textAlignDefs.textAlign, ...marginDefs}
}

/**
 * Maps the props every text component shares to classes and an inline style. A text that
 * truncates and trims clips in an inner span: the trimming blocks of the element itself would be
 * cut off. `inner` is the class of that span, `undefined` when there is none.
 */
export function resolveTypography<P extends Input>(
  {
    accent,
    align,
    muted,
    size,
    textOverflow,
    tone,
    trim,
    truncate: truncateProp,
    weight,
    ...props
  }: P,
  family: Family,
  defs: PropDefs,
): {
  className: string
  data: TypographyData
  inner: string | undefined
  rest: Record<string, unknown>
  style: CSSProperties | undefined
} {
  const resolved = resolveKitProps({...props, size, textAlign: align}, defs)

  const truncate = truncateProp || (textOverflow === 'ellipsis' ? 1 : undefined)
  const truncateClass =
    truncate === undefined ? undefined : truncate === 1 ? truncateLine : truncateClamp
  const innerTruncate = truncate !== undefined && Boolean(trim || textOverflow === 'ellipsis')

  const defaultColor = family.color ?? 'fg'
  const color = muted
    ? colorClasses.muted
    : accent
      ? colorClasses.accent
      : defaultColor === 'inherit'
        ? undefined
        : colorClasses[defaultColor]
  const fontWeight = weight ?? family.weight

  return {
    className: clsx(
      family.base,
      family.weights[fontWeight] ?? family.weights[family.weight],
      color,
      tone && toneClasses[tone],
      trim && trimClass,
      !innerTruncate && truncateClass,
      resolved.className,
    ),
    data: {
      'data-size': toData(size),
      'data-weight': weight,
      'data-tone': tone,
      'data-muted': muted ? '' : undefined,
      'data-accent': accent ? '' : undefined,
      'data-trim': trim ? '' : undefined,
      'data-truncate': toData(truncate),
    },
    inner: innerTruncate ? clsx(truncateClass) : undefined,
    rest: resolved.rest,
    style:
      truncate !== undefined && truncate > 1
        ? ({...resolved.style, '--kit-line-clamp': truncate} as CSSProperties)
        : resolved.style,
  }
}
