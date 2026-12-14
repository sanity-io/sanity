import {type CSSProperties} from 'react'

import {resolveProps} from '../props'
import {type PropDefs} from '../props/resolve'

/**
 * `resolveProps` for props objects of any shape: it only reads the keys that `defs` names, and
 * merges `className` and `style`.
 */
export function resolveKitProps(props: object, defs: PropDefs) {
  return resolveProps(props as {className?: string; style?: CSSProperties}, defs)
}
