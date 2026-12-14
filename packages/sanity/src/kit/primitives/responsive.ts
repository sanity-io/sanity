import {type StyleXArg} from '../sx'

export type {StyleXArg}

/**
 * A prop value, or one value per breakpoint: the first applies everywhere, the next ones from the
 * theme's `media0`, `media1`, ... (360px, 600px, 900px, 1200px, 1800px, 2400px) up. `null` and
 * `undefined` keep the value of the breakpoint before.
 */
export type Responsive<T> = T | readonly (T | null | undefined)[]

/** How many values a responsive array can carry: the base value and one for each theme `media`. */
export const BREAKPOINT_COUNT = 7

/**
 * A CSS property a prop controls. `styles` has one static style for each value the theme has a
 * token for. `dyn` takes the CSS value of each breakpoint and reads it from inline custom
 * properties, for any other value and for every responsive array.
 */
export interface Channel {
  styles: Readonly<Record<string, StyleXArg>>
  dyn: (...values: string[]) => StyleXArg
}

export function isResponsiveArray<T>(
  value: Responsive<T>,
): value is readonly (T | null | undefined)[] {
  return Array.isArray(value)
}

/**
 * The value of each of the `BREAKPOINT_COUNT` breakpoints. A breakpoint without a value takes the
 * one before it, and the first one without any takes `fallback`.
 */
export function fillBreakpoints<T>(
  values: readonly (T | null | undefined)[],
  toCss: (value: T) => string,
  fallback: string,
): string[] {
  const filled: string[] = []
  let previous = fallback
  for (let i = 0; i < BREAKPOINT_COUNT; i++) {
    const value = values[i]
    if (value !== null && value !== undefined) previous = toCss(value)
    filled.push(previous)
  }
  return filled
}

/**
 * Adds the styles that put `value` on `channel` to `into`. A single value with a token takes its
 * static style, so the common case sets no inline style.
 */
export function addChannel<T extends string | number | boolean>(
  into: StyleXArg[],
  channel: Channel,
  value: Responsive<T> | null | undefined,
  toCss: (value: T) => string,
  fallback = 'unset',
): void {
  if (value === null || value === undefined) return
  if (!isResponsiveArray(value)) {
    const style = channel.styles[String(value)]
    into.push(style ?? channel.dyn(...fillBreakpoints([value], toCss, fallback)))
    return
  }
  let last = value.length
  while (last > 0 && (value[last - 1] === null || value[last - 1] === undefined)) last--
  if (last === 0) return
  if (last === 1) {
    addChannel(into, channel, value[0], toCss, fallback)
    return
  }
  into.push(channel.dyn(...fillBreakpoints(value.slice(0, last), toCss, fallback)))
}
