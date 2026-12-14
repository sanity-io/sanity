/**
 * Converts px to a `rem` string, at the 16px root size the studio assumes.
 *
 * @internal
 */
export function rem(px: number): string {
  return px === 0 ? '0' : `${px / 16}rem`
}

/**
 * Runs `callback` after two animation frames, once the browser has painted. Returns a canceller.
 *
 * @internal
 */
export function raf2(callback: () => void): () => void {
  let inner = 0
  const outer = requestAnimationFrame(() => {
    inner = requestAnimationFrame(callback)
  })
  return () => {
    cancelAnimationFrame(outer)
    cancelAnimationFrame(inner)
  }
}
