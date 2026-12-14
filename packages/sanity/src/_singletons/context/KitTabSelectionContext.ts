import {createContext} from 'react'

import type {TabSelectionValue} from '../../kit/primitives/context'

/**
 * What a kit `Tab` reports to its `TabList`: it is selected, wherever in the list's tree it renders.
 *
 * @internal
 */
export const KitTabSelectionContext = createContext<TabSelectionValue | null>(null)
