/**
 * Converts px to rem, at 16px to the rem. `0` stays the number `0`.
 *
 * @internal
 */
export function rem(pixelValue: number): string | 0 {
  return pixelValue === 0 ? 0 : `${pixelValue / 16}rem`
}
