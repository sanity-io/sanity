/** The `@sanity/ui` 4 spacing scale, in px: what a spacing index such as `padding={3}` meant. */
const SPACE_PX = [0, 4, 8, 12, 20, 32, 52, 84, 136, 220]

/** The CSS length of a `@sanity/ui` 4 spacing index. */
export function spacePx(index: number): string {
  return `${SPACE_PX[index] ?? 0}px`
}
