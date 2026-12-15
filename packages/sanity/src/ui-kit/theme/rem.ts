/**
 * Converts a pixel value to `rem`, like `@sanity/ui`'s `rem`: `0` stays the number `0`.
 * @internal
 */
export function rem(pixelValue: number): string | 0 {
  return pixelValue === 0 ? 0 : `${pixelValue / 16}rem`
}
