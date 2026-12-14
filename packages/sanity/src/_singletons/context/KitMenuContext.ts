import {createContext} from 'react'

/**
 * What a `Menu` shares with its `MenuItem`s and `MenuGroup`s: the item that is active (the one
 * keyboard focus and the pointer sit on), and the callbacks an item reports to.
 *
 * @internal
 */
export interface MenuContextValue {
  version: 2
  activeElement: HTMLElement | null
  /** Registers an item's element, in DOM order. The returned function unregisters it */
  mount: (element: HTMLElement | null, selected?: boolean) => () => void
  onClickOutside?: (event: globalThis.MouseEvent) => void
  onEscape?: () => void
  onItemClick?: () => void
  /** Makes the item the event came from the active one. A mouse or a key event */
  onItemMouseEnter: (event: {currentTarget: HTMLElement}) => void
  onItemMouseLeave: (event: {currentTarget: HTMLElement}) => void
  registerElement?: (element: HTMLElement) => () => void
}

/**
 * @internal
 */
export const KitMenuContext = createContext<MenuContextValue | null>(null)
