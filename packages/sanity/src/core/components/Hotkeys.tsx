import {Kbd} from '@astryxdesign/core/Kbd'
import {type ComponentProps, type CSSProperties, type HTMLProps, type RefAttributes} from 'react'

import {useMediaIndex} from '../astryx'
import {RADIUS_VARS, resolveBreakpoints} from '../astryx/card/responsive'

/** A `@sanity/ui` 4 theme radius: an index, or `'full'` for a pill. */
type Radius = number | 'full'

/**
 * Properties for the `Hotkeys` component.
 *
 * @public
 */
export type HotkeysProps = {
  /** The names of the keys to render, in order. */
  keys?: string[]
  /** The font size of the keys, as a text size index. A list takes one entry per breakpoint. */
  fontSize?: number | number[]
  /** The space between the keys, as a spacing index. A list takes one entry per breakpoint. */
  gap?: number | number[]
  /** The padding of a key, as a spacing index. A list takes one entry per breakpoint. */
  padding?: number | number[]
  /** The corner radius of a key, as a radius index. A list takes one entry per breakpoint. */
  radius?: Radius | Radius[]
  /**
   * @deprecated Use `gap` instead.
   */
  space?: never
  /**
   * Whether to make the keys platform-aware (eg `alt` to `option` on Apple devices).
   *
   * @defaultValue true
   */
  makePlatformAware?: boolean
} & Omit<HTMLProps<HTMLElement>, 'ref' | 'size' | 'as' | 'keys'> &
  RefAttributes<HTMLElement>

const SPACE_PX = [0, 4, 8, 12, 20, 32, 52, 84, 136, 220]
const TEXT_SIZES = 5

function spaceLength(index: number): string {
  return `${index === 0.5 ? 2 : (SPACE_PX[index] ?? 0)}px`
}

/** The entry of a per-breakpoint list that applies at the current breakpoint. */
function atBreakpoint<T>(value: T | T[] | undefined, mediaIndex: number): T | undefined {
  const values = resolveBreakpoints(value)
  return values.length === 0 ? undefined : values[Math.min(mediaIndex, values.length - 1)]
}

/**
 * Renders given `keys` as "keycaps" visually.
 *
 * This is a wrapper around Astryx's `Kbd` component, which allows for altering keys
 * (eg `alt` to `option`) on Apple devices unless `makePlatformAware` is set to `false`.
 *
 * @param props - Properties to render with
 * @returns React element
 * @public
 */
export function Hotkeys({
  makePlatformAware = true,
  keys: hotKeys = [],
  fontSize,
  gap,
  padding,
  radius,
  // oxlint-disable-next-line no-deprecated -- taken out so a leftover `space` does not reach the DOM
  space: _space,
  style,
  ...props
}: HotkeysProps) {
  const mediaIndex = useMediaIndex()
  const keys = (makePlatformAware ? hotKeys.map(platformifyKey) : hotKeys).map(toKbdKey)
  if (keys.length === 0) return null

  // Astryx's key reads the font size, the corner radius and its padding from these theme
  // variables, so the props set them for the keys it renders
  const sizeIndex = atBreakpoint(fontSize, mediaIndex)
  const gapIndex = atBreakpoint(gap, mediaIndex)
  const paddingIndex = atBreakpoint(padding, mediaIndex)
  const radiusIndex = atBreakpoint(radius, mediaIndex)
  const keyStyle: Record<string, string | undefined> = {
    '--text-supporting-size':
      sizeIndex === undefined
        ? undefined
        : `var(--sanity-font-text-${Math.min(Math.max(sizeIndex, 0), TEXT_SIZES - 1)}-font-size)`,
    '--spacing-1': paddingIndex === undefined ? undefined : spaceLength(paddingIndex),
    '--radius-inner':
      radiusIndex === undefined
        ? undefined
        : radiusIndex === 'full'
          ? '9999px'
          : (RADIUS_VARS[radiusIndex] ?? undefined),
    // The keys sit next to each other with half a space step, as `@sanity/ui` 4 set them
    'gap': spaceLength(gapIndex ?? 0.5),
  }
  const definedStyle = Object.fromEntries(
    Object.entries(keyStyle).filter(([, value]) => value !== undefined),
  ) as CSSProperties

  return (
    <Kbd
      {...(props as Omit<ComponentProps<typeof Kbd>, 'keys'>)}
      keys={keys.join('+')}
      style={{...definedStyle, ...style}}
    />
  )
}

/** `Kbd` reads `+` as the separator between keys, and takes a lone plus sign as `plus`. */
function toKbdKey(key: string): string {
  return key === '+' ? 'plus' : key
}

/**
 * @internal
 */
const IS_APPLE_DEVICE =
  typeof navigator === 'undefined' || typeof navigator.platform !== 'string'
    ? false
    : /Mac|iPod|iPhone|iPad/.test(navigator.platform || '')

/**
 * Given key 'Alt', or 'Option' (case-insensitive), return the platform-appropriate key name
 * (eg 'Alt' on non-Apple devices, 'Option' on Apple devices).
 *
 * @param key - Key to platformify
 * @returns Platform-appropriate key name
 * @internal
 */
function platformifyKey(key: string): string {
  const lowerKey = key.toLowerCase()

  if (lowerKey === 'alt' && IS_APPLE_DEVICE) {
    return matchCase(key, 'option')
  }

  if (lowerKey === 'option' && !IS_APPLE_DEVICE) {
    return matchCase(key, 'alt')
  }

  return key
}

/**
 * Apply the case (lowercase/uppercase) of `original` to `target`, character by character,
 * eg matching ALL CAPS, all lowercase or Mixed Case.
 *
 * @param original - The original string to match case of
 * @param target - The target string to apply case to
 * @returns Target string with case applied from original
 * @internal
 */
function matchCase(original: string, target: string): string {
  const orgLength = original.length

  return target.replace(/./g, (char, i) => {
    // Replace character by character matching case of original
    // If running out of original, just return the target case as-is
    return i < orgLength && original[i] === original[i].toUpperCase() ? char.toUpperCase() : char
  })
}
