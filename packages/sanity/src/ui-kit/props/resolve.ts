import {clsx} from 'clsx'
import {type CSSProperties} from 'react'

/**
 * A value, or one value per breakpoint: index 0 is the base value and index `n` applies from the
 * theme's `media[n - 1]` up (360, 600, 900, 1200 and 1800 px). `null` and `undefined` entries
 * inherit the previous breakpoint, like `@sanity/ui`.
 * @internal
 */
export type Responsive<T> = T | readonly (T | null | undefined)[]

/** One record of class names per breakpoint, keyed by prop value (`props/*.css.ts`). */
export type UnionClassMap = readonly Readonly<Record<string, string>>[]

/** The custom properties a free-valued prop writes, and the classes that read them. */
export interface FreePropDef {
  vars: readonly string[]
  classes: readonly string[]
  /** Turns a prop value into a CSS value, e.g. numbers into `px` for sizes */
  toCss?: (value: string | number) => string
}

/** How each prop a component accepts maps to classes: a union map, or a free-valued def. */
export type PropDefs = Record<string, UnionClassMap | FreePropDef>

const BREAKPOINT_COUNT = 6

function isFreeDef(def: UnionClassMap | FreePropDef): def is FreePropDef {
  return 'vars' in def
}

/**
 * Splits `props` into the class names and inline custom properties of the props in `defs`, and the
 * rest. `className` and `style` from `props` are merged in.
 * @internal
 */
export function resolveProps<P extends {className?: string; style?: CSSProperties}>(
  props: P,
  defs: PropDefs,
): {className: string; style: CSSProperties | undefined; rest: Record<string, unknown>} {
  const classNames: string[] = []
  let style: Record<string, string> | undefined
  const rest: Record<string, unknown> = {}

  for (const key of Object.keys(props)) {
    if (key === 'className' || key === 'style') continue
    const value = (props as Record<string, unknown>)[key]
    const def = defs[key]
    if (!def) {
      rest[key] = value
      continue
    }
    if (value === undefined || value === null) continue
    const values = Array.isArray(value) ? value.slice(0, BREAKPOINT_COUNT) : [value]

    for (let i = 0; i < values.length; i++) {
      const v = values[i] as string | number | null | undefined
      if (v === null || v === undefined) continue
      if (isFreeDef(def)) {
        style ??= {}
        style[def.vars[i]] = def.toCss ? def.toCss(v) : String(v)
        classNames.push(def.classes[i])
      } else {
        const className = def[i]?.[String(v)]
        if (className) classNames.push(className)
      }
    }
  }

  return {
    className: clsx(classNames, props.className),
    style: style || props.style ? ({...style, ...props.style} as CSSProperties) : undefined,
    rest,
  }
}

/** Numbers become `px`; strings pass through (`'100%'`, `'fill'` is handled by the component). */
export function toPx(value: string | number): string {
  return typeof value === 'number' ? `${value}px` : value
}
