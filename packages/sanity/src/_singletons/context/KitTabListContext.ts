import {createContext} from 'react'

/**
 * Set by a `TabList` to tell its `Tab`s that they sit in a roving-focus tab list.
 *
 * @internal
 */
export const KitTabListContext = createContext<boolean>(false)
