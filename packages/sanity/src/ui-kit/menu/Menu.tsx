import {clsx} from 'clsx'
import {type HTMLProps, useCallback, useEffect, useMemo, useRef, useState} from 'react'

import {MenuContext, type MenuContextValue} from '../../_singletons/context/MenuContext'
import {
  gapDefs,
  paddingDefs,
  type PaddingProps,
  resolveProps,
  type Responsive,
  type Space,
} from '../props'
import {useLayer} from './layerContract'
import {menu as menuStyle, menuStack} from './Menu.css'
import {isTopMenu, pushMenu} from './menuStack'
import {useMenuController} from './useMenuController'
import {propsClassName, setRef, useClickOutside, useGlobalKeyDown} from './utils'

/** @public */
export interface MenuOwnProps extends PaddingProps {
  gap?: Responsive<Space>
  /** Called for a mouse press outside the menu, while it is the topmost menu */
  onClickOutside?: (event: MouseEvent) => void
  /** Called for Escape, while the menu is the topmost menu */
  onEscape?: () => void
  /** Called after an item was clicked */
  onItemClick?: () => void
  /** Called with the index of the item that became active */
  onItemSelect?: (index: number) => void
  /** The element Tab moves the focus back to, the button of a `MenuButton` */
  originElement?: HTMLElement | null
  /** Called with the menu element. The returned function is called when it goes away */
  registerElement?: (element: HTMLElement) => () => void
  /** The item to give the focus to when the menu mounts: `null` leaves the focus where it is */
  shouldFocus?: 'first' | 'last' | null
}

/** @public */
export type MenuProps = MenuOwnProps &
  Omit<HTMLProps<HTMLDivElement>, 'as' | 'height' | 'role' | 'tabIndex' | keyof MenuOwnProps>

/**
 * A list of `MenuItem`s, `MenuGroup`s and `MenuDivider`s. It moves the focus between its items
 * with the arrow keys, Home and End, and reports Escape and presses outside it.
 *
 * @public
 */
export function Menu(props: MenuProps) {
  const {
    children,
    className,
    gap = 1,
    onClickOutside,
    onEscape,
    onItemClick,
    onItemSelect,
    onKeyDown,
    originElement,
    padding = 1,
    paddingBottom,
    paddingLeft,
    paddingRight,
    paddingTop,
    paddingX,
    paddingY,
    ref: forwardedRef,
    registerElement,
    shouldFocus = null,
    style,
    ...rest
  } = props

  const rootElementRef = useRef<HTMLDivElement | null>(null)
  const {isTopLayer} = useLayer()
  const [menuId] = useState(() => Symbol('menu'))

  useEffect(() => pushMenu(menuId), [menuId])

  const {
    activeElement,
    activeIndex,
    handleItemMouseEnter,
    handleItemMouseLeave,
    handleKeyDown,
    mount,
  } = useMenuController({onKeyDown, originElement, shouldFocus, rootElementRef})

  const handleRefChange = useCallback(
    (element: HTMLDivElement | null) => {
      if (!element) return undefined
      rootElementRef.current = element
      const cleanupRef = setRef(forwardedRef, element)
      const unregister = registerElement?.(element)
      return () => {
        unregister?.()
        rootElementRef.current = null
        if (typeof cleanupRef === 'function') cleanupRef()
        else setRef(forwardedRef, null)
      }
    },
    [forwardedRef, registerElement],
  )

  useEffect(() => {
    onItemSelect?.(activeIndex)
  }, [activeIndex, onItemSelect])

  useClickOutside(
    isTopLayer && onClickOutside
      ? (event) => {
          if (isTopMenu(menuId)) onClickOutside(event)
        }
      : undefined,
    () => [rootElementRef.current],
  )

  useGlobalKeyDown(
    isTopLayer
      ? (event) => {
          if (event.key !== 'Escape' || !isTopMenu(menuId)) return
          event.stopPropagation()
          onEscape?.()
        }
      : undefined,
  )

  const value = useMemo<MenuContextValue>(
    () => ({
      version: 2,
      activeElement,
      mount,
      onClickOutside,
      onEscape,
      onItemClick,
      onItemMouseEnter: handleItemMouseEnter,
      onItemMouseLeave: handleItemMouseLeave,
      registerElement,
    }),
    [
      activeElement,
      handleItemMouseEnter,
      handleItemMouseLeave,
      mount,
      onClickOutside,
      onEscape,
      onItemClick,
      registerElement,
    ],
  )

  const box = resolveProps(
    {
      className,
      style,
      padding,
      paddingBottom,
      paddingLeft,
      paddingRight,
      paddingTop,
      paddingX,
      paddingY,
    },
    paddingDefs,
  )
  const gapClassName = propsClassName({gap}, gapDefs)

  return (
    <MenuContext value={value}>
      <div
        data-ui="Menu"
        {...rest}
        className={clsx(menuStyle, box.className)}
        style={box.style}
        onKeyDown={handleKeyDown}
        ref={handleRefChange}
        role="menu"
        tabIndex={-1}
      >
        <div className={clsx(menuStack, gapClassName)}>{children}</div>
      </div>
    </MenuContext>
  )
}
