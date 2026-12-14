import {
  // oxlint-disable-next-line eslint/no-restricted-imports -- the kit is imported relatively into the one `sanity` bundle, so its contexts cannot be duplicated
  createContext,
} from 'react'

import {type Placement} from '../interactive/placement'
import {type Radius, type Responsive} from '../interactive/responsive'

/** The popover props `MenuButton` and `MenuGroup` take, as far as a UI SDK menu popup honours them. */
export interface MenuPopoverOptions {
  matchReferenceWidth?: boolean
  placement?: Placement
  radius?: Responsive<Radius>
  scheme?: 'light' | 'dark'
  width?: number | 'auto' | Array<number | 'auto'>
  // The remaining v4 popover props (`portal`, `constrainSize`, `preventOverflow`, boundaries and so
  // on) have nothing to do: the UI SDK renders the menu in the top layer and keeps it on screen.
  [key: string]: unknown
}

/** Set by `MenuButton` (and `MenuGroup`) so the `Menu` inside renders the popup that belongs to it. */
export interface MenuHostValue {
  /** `MenuButton`'s `__unstable_disableRestoreFocusOnClose`: focus stays where it is on close. */
  disableRestoreFocus?: boolean
  popover?: MenuPopoverOptions
}

export const MenuHostContext = createContext<MenuHostValue | null>(null)

/** Set by `Menu` for the items inside it. */
export interface MenuItemsValue {
  onItemClick?: () => void
}

export const MenuItemsContext = createContext<MenuItemsValue | null>(null)
