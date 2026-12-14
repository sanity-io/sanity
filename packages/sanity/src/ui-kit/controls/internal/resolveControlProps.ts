import {type CSSProperties} from 'react'

import {resolveProps} from '../../props'
import {type PropDefs} from '../../props/resolve'

/**
 * `resolveProps` for a plain object of the props in `defs`: the class names (and inline custom
 * properties) they compile to, merged with `className` and `style`.
 * @internal
 */
export function resolveControlProps(
  props: Record<string, unknown>,
  defs: PropDefs,
  extra?: {className?: string; style?: CSSProperties},
) {
  return resolveProps({...props, ...extra}, defs)
}
