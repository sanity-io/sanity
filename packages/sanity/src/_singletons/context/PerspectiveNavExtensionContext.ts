import {createContext} from 'react'
import type {ReactNode} from 'react'

import type {PerspectiveNavExtension} from '../../core/perspective/navbar/PerspectiveNavExtension'

/**
 * What a host adds to or changes in the navbar's global perspective. Unset, the navbar is unchanged.
 * @internal
 */
export const PerspectiveNavExtensionContext = createContext<PerspectiveNavExtension | undefined>(
  undefined,
)

/**
 * The footer rows of the global perspective's releases menu. Provided by `GlobalPerspectiveNav`
 * only, so the other releases pickers (the new document banner's) never show them.
 * @internal
 */
export const GlobalReleasesMenuFooterContext = createContext<ReactNode>(null)
