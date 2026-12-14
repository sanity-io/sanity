import {resolveProps} from '../props'
import {type PropDefs} from '../props/resolve'

/**
 * The classes and inline custom properties of the responsive props in `values` (see
 * `resolveProps`), for a component that does not take `className` and `style` through them.
 */
export function resolvePropClasses(
  values: Record<string, unknown>,
  defs: PropDefs,
): ReturnType<typeof resolveProps> {
  return resolveProps({...values, className: undefined}, defs)
}
