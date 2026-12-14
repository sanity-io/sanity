import type * as stylex from '@stylexjs/stylex'
import {type CSSProperties} from 'react'

import {
  paddingBottomStyles,
  paddingLeftStyles,
  paddingRightStyles,
  paddingTopStyles,
  radiusStyles,
  shadowStyles,
} from './cardStyles'
import {
  isUniform,
  RADIUS_VARS,
  type Responsive,
  resolveBreakpoints,
  responsiveStyles,
  responsiveVars,
  SHADOW_VARS,
  SPACE_VARS,
} from './responsive'

/** One argument of `stylex.props`. */
type StyleArg = stylex.StyleXArray<stylex.CompiledStyles | null | undefined | false>

/** The spacing props of a card. */
export interface CardLayoutInput {
  padding?: Responsive<number>
  paddingX?: Responsive<number>
  paddingY?: Responsive<number>
  paddingTop?: Responsive<number>
  paddingRight?: Responsive<number>
  paddingBottom?: Responsive<number>
  paddingLeft?: Responsive<number>
  radius?: Responsive<number>
  shadow?: Responsive<number>
}

/** What a card's padding, radius and shadow come to. */
export interface CardLayout {
  /** StyleX styles to apply, in order. */
  styles: StyleArg[]
  /**
   * Inline custom properties for the props that change with the viewport. `undefined` when every
   * prop is a single value, which is the usual case.
   */
  vars: CSSProperties | undefined
}

/** Picks the static style for an index out of a `stylex.create` table keyed `<prefix><index>`. */
function pick(table: object, prefix: string): (index: number) => StyleArg {
  return (index) => Reflect.get(table, `${prefix}${index}`) ?? null
}

/**
 * A prop with one value everywhere resolves to a static StyleX class. A prop that changes with the
 * viewport resolves to a style that reads custom properties, and the values to set them with.
 */
function resolveProp(
  values: number[],
  pickStatic: (index: number) => StyleArg,
  responsive: StyleArg,
  name: Parameters<typeof responsiveVars>[0],
  tokens: string[],
): {style: StyleArg; vars: CSSProperties | undefined} {
  if (values.length === 0) return {style: null, vars: undefined}
  if (isUniform(values)) return {style: pickStatic(values[0]), vars: undefined}
  return {
    style: responsive,
    vars: responsiveVars(
      name,
      values.map((index) => tokens[index]),
    ),
  }
}

/**
 * Resolves the padding, radius and shadow props of a card with the precedence of v4: `padding`,
 * then `paddingX` / `paddingY`, then the single sides, each overriding the one before.
 */
export function resolveCardLayout(input: CardLayoutInput): CardLayout {
  const resolved = [
    resolveProp(
      resolveBreakpoints(input.padding, input.paddingY, input.paddingTop),
      pick(paddingTopStyles, 's'),
      responsiveStyles.paddingTop,
      'pt',
      SPACE_VARS,
    ),
    resolveProp(
      resolveBreakpoints(input.padding, input.paddingX, input.paddingRight),
      pick(paddingRightStyles, 's'),
      responsiveStyles.paddingRight,
      'pr',
      SPACE_VARS,
    ),
    resolveProp(
      resolveBreakpoints(input.padding, input.paddingY, input.paddingBottom),
      pick(paddingBottomStyles, 's'),
      responsiveStyles.paddingBottom,
      'pb',
      SPACE_VARS,
    ),
    resolveProp(
      resolveBreakpoints(input.padding, input.paddingX, input.paddingLeft),
      pick(paddingLeftStyles, 's'),
      responsiveStyles.paddingLeft,
      'pl',
      SPACE_VARS,
    ),
    resolveProp(
      resolveBreakpoints(input.radius),
      pick(radiusStyles, 'r'),
      responsiveStyles.radius,
      'radius',
      RADIUS_VARS,
    ),
    resolveProp(
      resolveBreakpoints(input.shadow),
      pick(shadowStyles, 'e'),
      responsiveStyles.shadow,
      'shadow',
      SHADOW_VARS,
    ),
  ]

  let vars: CSSProperties | undefined
  for (const entry of resolved) {
    if (entry.vars) vars = {...vars, ...entry.vars}
  }
  return {styles: resolved.map((entry) => entry.style), vars}
}
