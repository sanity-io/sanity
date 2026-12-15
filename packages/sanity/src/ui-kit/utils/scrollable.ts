/** Whether `el` can scroll on either axis (`overflow: auto | scroll`). @internal */
export function isScrollable(el: unknown): boolean {
  if (!(el instanceof Element)) return false
  const style = window.getComputedStyle(el)
  return (
    style.overflowX.includes('auto') ||
    style.overflowX.includes('scroll') ||
    style.overflowY.includes('auto') ||
    style.overflowY.includes('scroll')
  )
}
