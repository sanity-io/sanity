/**
 * `px` in `rem`, as `@sanity/ui`'s `rem()` does, so a size follows the user's font size setting.
 * `0` stays the number `0`.
 * @internal
 */
export function rem(pixelValue: number): string | 0 {
  if (pixelValue === 0) return 0
  return `${pixelValue / 16}rem`
}
