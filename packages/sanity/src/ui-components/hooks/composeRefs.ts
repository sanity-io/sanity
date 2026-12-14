import {type Ref} from 'react'

/**
 * Combines refs into one callback ref. Memoise the result, or React detaches and re-attaches
 * every ref on each render.
 *
 * @internal
 */
export function composeRefs<T>(...refs: Array<Ref<T> | undefined>): (node: T | null) => void {
  return (node) => {
    for (const ref of refs) {
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    }
  }
}
