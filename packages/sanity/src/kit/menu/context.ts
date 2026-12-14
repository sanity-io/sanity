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
  /** Where the popup's DOM node goes, as with v4. It shows in the top layer wherever it is. */
  portal?: boolean | string
  // The remaining v4 popover props have nothing to do: the UI SDK renders the menu in the top
  // layer, keeps it on screen and animates it. They are accepted so a call site's options type
  // checks.
  __unstable_margins?: unknown
  animate?: unknown
  arrow?: unknown
  boundaryElement?: unknown
  constrainSize?: unknown
  fallbackPlacements?: unknown
  floatingBoundary?: unknown
  overflow?: unknown
  padding?: unknown
  preventOverflow?: unknown
  referenceBoundary?: unknown
  shadow?: unknown
  tone?: unknown
  zOffset?: unknown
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
