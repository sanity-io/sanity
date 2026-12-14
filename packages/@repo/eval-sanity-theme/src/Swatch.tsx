import {TOKEN_PATHS} from '../generated/token-paths.ts'
import {SwatchPanels, type SwatchProps} from './SwatchPanels.tsx'

export {cssVar, type ResolveToken, type SwatchProps, type SwatchScheme} from './SwatchPanels.tsx'

/**
 * The theme swatch: ramps, surfaces, tones × states, text styles, radii, space, elevation, focus ring
 * and component tokens, light and dark side by side. Render it under the stack's theme adapter.
 */
export function Swatch(props: SwatchProps) {
  return <SwatchPanels {...props} tokenPaths={TOKEN_PATHS} />
}
