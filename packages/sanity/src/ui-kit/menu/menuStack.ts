// The menus that are mounted, in the order they mounted. A submenu mounts after its parent, so
// the last one is the topmost: only that one answers Escape and an outside click, as the topmost
// `Layer` does for `@sanity/ui`. Replaced by `useLayer().isTopLayer` once `ui-kit/layer` lands.
const stack: symbol[] = []

/** @internal */
export function pushMenu(id: symbol): () => void {
  stack.push(id)
  return () => {
    const index = stack.lastIndexOf(id)
    if (index > -1) stack.splice(index, 1)
  }
}

/** @internal */
export function isTopMenu(id: symbol): boolean {
  return stack[stack.length - 1] === id
}
