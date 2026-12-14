/** Converts px to `rem` (16px root), like `@sanity/ui`'s `rem`. */
export function rem(pixelValue: number): string | 0 {
  return pixelValue === 0 ? 0 : `${pixelValue / 16}rem`
}
