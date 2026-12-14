import {createContext} from 'react'

import type {SetVariant} from '../../core/perspective/useSetVariant'

/**
 * Where `useSetVariant` sends a variant pick made inside a document pane: the pane's own variant.
 * `null` outside a document pane, where a pick sets the studio-wide variant (the navbar's).
 *
 * @internal
 */
export const PaneSetVariantContext = createContext<SetVariant | null>(null)
