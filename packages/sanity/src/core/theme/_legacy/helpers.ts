import {getLuminance, parseToRgb, rgb} from 'polished'

/**
 * @internal
 */
export function _toHex(color: string): string {
  const {red, green, blue} = parseToRgb(color)
  return rgb(red, green, blue)
}

/**
 * @internal
 */
export function _isDark(bg: string, fg: string): boolean {
  return getLuminance(bg) < getLuminance(fg)
}
