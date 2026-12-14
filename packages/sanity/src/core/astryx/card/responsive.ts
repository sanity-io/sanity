import {media, primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type CSSProperties} from 'react'

/**
 * A value that can change with the viewport. A single value applies everywhere. In an array the
 * first entry applies from the smallest viewport, and each following entry from the next theme
 * breakpoint up (`media0` is index 1, `media1` index 2, …), as in `@sanity/ui` v4.
 *
 * @internal
 */
export type Responsive<T> = T | T[]

/** The largest number of entries an array can usefully have: the base plus one per breakpoint. */
const BREAKPOINT_COUNT = 7

/** `var(--sanity-space-N)` by v4 space index. */
export const SPACE_VARS = [
  primitives['--sanity-space-0'],
  primitives['--sanity-space-1'],
  primitives['--sanity-space-2'],
  primitives['--sanity-space-3'],
  primitives['--sanity-space-4'],
  primitives['--sanity-space-5'],
  primitives['--sanity-space-6'],
  primitives['--sanity-space-7'],
  primitives['--sanity-space-8'],
  primitives['--sanity-space-9'],
]

/** `var(--sanity-radius-N)` by v4 radius index. */
export const RADIUS_VARS = [
  primitives['--sanity-radius-0'],
  primitives['--sanity-radius-1'],
  primitives['--sanity-radius-2'],
  primitives['--sanity-radius-3'],
  primitives['--sanity-radius-4'],
  primitives['--sanity-radius-5'],
  primitives['--sanity-radius-6'],
]

/**
 * `var(--sanity-elevation-N)` by v4 shadow index. 0 is a transparent shadow rather than `none`:
 * the focus ring appends this value to its own `box-shadow` list, where `none` is invalid.
 */
export const SHADOW_VARS = [
  '0 0 #0000',
  semantic['--sanity-elevation-1'],
  semantic['--sanity-elevation-2'],
  semantic['--sanity-elevation-3'],
  semantic['--sanity-elevation-4'],
  semantic['--sanity-elevation-5'],
]

/** @internal */
function toArray<T>(value: Responsive<T> | undefined): T[] {
  if (value === undefined) return []
  return Array.isArray(value) ? value : [value]
}

/**
 * Picks the source that wins for one property and returns its value per breakpoint. The sources
 * run from least to most specific (`padding`, then `paddingX`, then `paddingTop`): as in v4's CSS,
 * the last one that is set at all wins at every breakpoint, because its first entry applies
 * everywhere. Entries past its end repeat its last value. Returns `[]` when no source is set.
 *
 * @internal
 */
export function resolveBreakpoints<T>(...sources: (Responsive<T> | undefined)[]): T[] {
  for (let index = sources.length - 1; index >= 0; index--) {
    const values = toArray(sources[index]).slice(0, BREAKPOINT_COUNT)
    if (values.length > 0) return values
  }
  return []
}

/** @internal */
export function isUniform<T>(values: T[]): boolean {
  return values.every((value) => value === values[0])
}

/**
 * Responsive padding, radius and shadow read one custom property per breakpoint, set inline by
 * `responsiveVars`. They are only used when a prop is an array that actually changes, so most cards
 * carry no inline style at all.
 */
export const responsiveStyles = stylex.create({
  paddingTop: {
    paddingTop: {
      default: 'var(--studio-card-pt-0)',
      [media.media0]: 'var(--studio-card-pt-1)',
      [media.media1]: 'var(--studio-card-pt-2)',
      [media.media2]: 'var(--studio-card-pt-3)',
      [media.media3]: 'var(--studio-card-pt-4)',
      [media.media4]: 'var(--studio-card-pt-5)',
      [media.media5]: 'var(--studio-card-pt-6)',
    },
  },
  paddingRight: {
    paddingRight: {
      default: 'var(--studio-card-pr-0)',
      [media.media0]: 'var(--studio-card-pr-1)',
      [media.media1]: 'var(--studio-card-pr-2)',
      [media.media2]: 'var(--studio-card-pr-3)',
      [media.media3]: 'var(--studio-card-pr-4)',
      [media.media4]: 'var(--studio-card-pr-5)',
      [media.media5]: 'var(--studio-card-pr-6)',
    },
  },
  paddingBottom: {
    paddingBottom: {
      default: 'var(--studio-card-pb-0)',
      [media.media0]: 'var(--studio-card-pb-1)',
      [media.media1]: 'var(--studio-card-pb-2)',
      [media.media2]: 'var(--studio-card-pb-3)',
      [media.media3]: 'var(--studio-card-pb-4)',
      [media.media4]: 'var(--studio-card-pb-5)',
      [media.media5]: 'var(--studio-card-pb-6)',
    },
  },
  paddingLeft: {
    paddingLeft: {
      default: 'var(--studio-card-pl-0)',
      [media.media0]: 'var(--studio-card-pl-1)',
      [media.media1]: 'var(--studio-card-pl-2)',
      [media.media2]: 'var(--studio-card-pl-3)',
      [media.media3]: 'var(--studio-card-pl-4)',
      [media.media4]: 'var(--studio-card-pl-5)',
      [media.media5]: 'var(--studio-card-pl-6)',
    },
  },
  radius: {
    borderRadius: {
      default: 'var(--studio-card-radius-0)',
      [media.media0]: 'var(--studio-card-radius-1)',
      [media.media1]: 'var(--studio-card-radius-2)',
      [media.media2]: 'var(--studio-card-radius-3)',
      [media.media3]: 'var(--studio-card-radius-4)',
      [media.media4]: 'var(--studio-card-radius-5)',
      [media.media5]: 'var(--studio-card-radius-6)',
    },
  },
  shadow: {
    'boxShadow': 'var(--card-elevation)',
    '--card-elevation': {
      default: 'var(--studio-card-shadow-0)',
      [media.media0]: 'var(--studio-card-shadow-1)',
      [media.media1]: 'var(--studio-card-shadow-2)',
      [media.media2]: 'var(--studio-card-shadow-3)',
      [media.media3]: 'var(--studio-card-shadow-4)',
      [media.media4]: 'var(--studio-card-shadow-5)',
      [media.media5]: 'var(--studio-card-shadow-6)',
    },
  },
})

/**
 * Sets `--studio-card-<name>-<breakpoint>` for every breakpoint, from per-breakpoint token
 * values. A breakpoint the values do not reach repeats the last one.
 */
export function responsiveVars(
  name: 'pt' | 'pr' | 'pb' | 'pl' | 'radius' | 'shadow',
  values: (string | undefined)[],
): CSSProperties {
  const vars: Record<string, string> = {}
  for (let index = 0; index < BREAKPOINT_COUNT; index++) {
    const value = values[Math.min(index, values.length - 1)]
    if (value !== undefined) vars[`--studio-card-${name}-${index}`] = value
  }
  return vars as CSSProperties
}
