import {createContext} from 'react'

import type {KitRootValue} from '../../kit/primitives/context'

/**
 * What the Studio kit's `useRootTheme()` reads: the scheme and tone the studio root was rendered
 * with.
 *
 * @internal
 */
export const KitRootContext = createContext<KitRootValue>({
  version: 0,
  scheme: 'light',
  tone: 'default',
})
