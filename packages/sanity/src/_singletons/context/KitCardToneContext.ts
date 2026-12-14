import {createContext} from 'react'

import type {StateTone} from '../../kit/primitives/types'

/**
 * The tone of the nearest kit `Card`, which a `Card` with `tone="inherit"` takes its states from.
 *
 * @internal
 */
export const KitCardToneContext = createContext<StateTone>('default')
