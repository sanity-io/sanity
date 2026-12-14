import {clsx} from 'clsx'
import {type CSSProperties} from 'react'

import {kitScales} from '../theme/tokens'
import {spaceVars} from './spaceTokens'

/**
 * A value, or one value per breakpoint: index 0 is the base value and index `n` applies from the
 * theme's `media[n - 1]` up (360, 600, 900, 1200, 1800 and 2400 px). `null` and `undefined`
 * entries inherit the previous breakpoint, like `@sanity/ui`.
 * @internal
 */
export type Responsive<T> = T | readonly (T | null | undefined)[]

/** One record of class names per breakpoint, keyed by prop value (`props/*.css.ts`). */
export type UnionClassMap = readonly Readonly<Record<string, string>>[]

/** The custom properties a free-valued prop writes, and the classes that read them. */
export interface FreePropDef {
  vars: readonly string[]
  classes: readonly string[]
  /** Turns a prop value into a CSS value, e.g. numbers into `px` for sizes. `undefined` drops it */
  toCss?: (value: string | number) => string | undefined
}

/** A prop that is another prop under a different name, e.g. v4's `Flex` `align` for `alignItems` */
export interface AliasPropDef {
  alias: string
  /** Turns a value of this prop into a value of the aliased prop */
  toValue?: (value: string | number | boolean) => string | number | boolean
}

/** How each prop a component accepts maps to classes: a union map, a free-valued def or an alias. */
export type PropDefs = Record<string, UnionClassMap | FreePropDef | AliasPropDef>

/** The base value and one per theme breakpoint: what the generated classes cover */
const BREAKPOINT_COUNT = kitScales.media.length + 1

function isAliasDef(def: UnionClassMap | FreePropDef | AliasPropDef): def is AliasPropDef {
  return 'alias' in def
}

function isFreeDef(def: UnionClassMap | FreePropDef): def is FreePropDef {
  return 'vars' in def
}

/**
 * Splits `props` into the class names and inline custom properties of the props in `defs`, and the
 * rest. `className` and `style` from `props` are merged in.
 * @internal
 */
export function resolveProps(
  props: object,
  defs: PropDefs,
): {className: string; style: CSSProperties | undefined; rest: Record<string, unknown>} {
  const {className: ownClassName, style: ownStyle} = props as {
    className?: string
    style?: CSSProperties
  }
  const classNames: string[] = []
  let style: Record<string, string> | undefined
  const rest: Record<string, unknown> = {}

  for (const key of Object.keys(props)) {
    if (key === 'className' || key === 'style') continue
    const value = (props as Record<string, unknown>)[key]
    let def = defs[key]
    if (!def) {
      rest[key] = value
      continue
    }
    if (value === undefined || value === null) continue
    let toValue: AliasPropDef['toValue']
    if (isAliasDef(def)) {
      toValue = def.toValue
      def = defs[def.alias]
      if (!def || isAliasDef(def)) {
        rest[key] = value
        continue
      }
    }
    const values = Array.isArray(value) ? value.slice(0, BREAKPOINT_COUNT) : [value]

    for (let i = 0; i < values.length; i++) {
      let v = values[i] as string | number | boolean | null | undefined
      if (v === null || v === undefined) continue
      if (toValue) v = toValue(v)
      if (isFreeDef(def)) {
        const cssValue = def.toCss ? def.toCss(v as string | number) : String(v)
        if (cssValue === undefined) continue
        style ??= {}
        style[def.vars[i]] = cssValue
        classNames.push(def.classes[i])
      } else {
        const className = def[i]?.[String(v)]
        if (className) classNames.push(className)
      }
    }
  }

  return {
    className: clsx(classNames, ownClassName),
    style: style || ownStyle ? ({...style, ...ownStyle} as CSSProperties) : undefined,
    rest,
  }
}

/**
 * A value of the space props: a step of the space scale as the CSS variable of its token, a
 * negative step as the negation of it, `auto` and `inherit` as they are. Anything else is dropped.
 */
export function toSpace(value: string | number): string | undefined {
  if (typeof value === 'string') return value === 'auto' || value === 'inherit' ? value : undefined
  const step = Math.abs(value) as keyof typeof spaceVars
  const ref = spaceVars[step]
  if (!ref) return undefined
  return value < 0 ? `calc(-1 * ${ref})` : ref
}

/** The gap of an `Inline`: a step of the space scale, or `0.5` for half of space 1 */
export function toInlineSpace(value: string | number): string | undefined {
  if (value === 0.5) return `calc(${spaceVars[1]} / 2)`
  return typeof value === 'number' && value >= 0 ? toSpace(value) : undefined
}

/** Numbers become `px`; strings pass through (`'100%'`). */
export function toPx(value: string | number): string {
  return typeof value === 'number' ? `${value}px` : value
}

/** The v4 `height` values: `fill` is `100%`; `stretch` is a CSS keyword and passes through. */
export function toHeight(value: string | number): string {
  return value === 'fill' ? '100%' : toPx(value)
}

/** v4 grid templates: a number of columns or rows is that many equal tracks. */
export function toGridTemplate(value: string | number): string {
  return typeof value === 'number' ? `repeat(${value}, minmax(0, 1fr))` : value
}

const GRID_AUTO_TRACK: Record<string, string> = {
  min: 'min-content',
  max: 'max-content',
  fr: 'minmax(0, 1fr)',
}

/** v4 `autoRows` and `autoCols`: `min`, `max` and `fr` name a track size. */
export function toGridAutoTrack(value: string | number): string {
  return GRID_AUTO_TRACK[value] ?? String(value)
}

/** v4 grid items: a number is a span, `full` goes from the first line to the last. */
export function toGridLine(value: string | number): string {
  if (typeof value === 'number') return `span ${value} / span ${value}`
  return value === 'full' ? '1 / -1' : value
}
