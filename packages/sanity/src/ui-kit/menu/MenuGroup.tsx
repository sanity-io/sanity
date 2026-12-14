import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {clsx} from 'clsx'
import {
  type ElementType,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  startTransition,
  use,
  useCallback,
  useEffect,
  useState,
} from 'react'
import {KitMenuContext} from 'sanity/_singletons'

import {renderIcon} from '../controls/internal/renderIcon'
import {
  gapDefs,
  paddingDefs,
  resolveProps,
  shapeDefs,
  type Radius,
  type Responsive,
  type Space,
} from '../props'
import {Menu, type MenuProps} from './Menu'
import {
  menuItem,
  menuItemContent,
  menuItemEllipsis,
  menuItemIcon,
  menuItemText,
} from './MenuItem.css'
import {MenuPopover, type MenuPopoverProps} from './MenuPopover'
import {selectableTone} from './selectableTone.css'
import {text as textStyle} from './text.css'
import {type MenuTone, type PolymorphicProps} from './types'
import {baseValue, propsClassName, setRef} from './utils'

/** @public */
export interface MenuGroupOwnProps {
  fontSize?: number | number[]
  gap?: Responsive<Space>
  icon?: ElementType | ReactNode
  /** Props for the submenu's `Menu` */
  menu?: Omit<
    MenuProps,
    | 'onBlurCapture'
    | 'onClickOutside'
    | 'onEscape'
    | 'onItemClick'
    | 'onKeyDown'
    | 'onMouseEnter'
    | 'registerElement'
    | 'shouldFocus'
  >
  padding?: Responsive<Space>
  popover?: Omit<MenuPopoverProps, 'open'>
  radius?: Responsive<Radius>
  text: ReactNode
  tone?: MenuTone
}

/** @public */
export type MenuGroupProps<E extends ElementType = 'button'> = PolymorphicProps<
  MenuGroupOwnProps,
  E
>

/**
 * A row of a `Menu` that opens a submenu, of its children, to the side on hover, click or
 * ArrowRight. ArrowLeft in the submenu closes it.
 *
 * @public
 */
export function MenuGroup<E extends ElementType = 'button'>(props: MenuGroupProps<E>) {
  const {
    as = 'button',
    children,
    className,
    disabled,
    fontSize: fontSizeProp = 1,
    gap = 3,
    icon,
    menu: menuProps,
    onClick,
    padding = 3,
    popover,
    radius = 2,
    ref: forwardedRef,
    style,
    text,
    tone = 'default',
    ...rest
  } = props as MenuGroupProps<ElementType>

  const menu = use(KitMenuContext)
  if (!menu) throw new Error('MenuGroup: it must be rendered in a Menu')
  const {
    activeElement,
    mount,
    onClickOutside,
    onEscape,
    onItemClick,
    onItemMouseEnter,
    registerElement,
  } = menu

  const [rootElement, setRootElement] = useState<HTMLElement | null>(null)
  const [shouldFocus, setShouldFocus] = useState<'first' | null>(null)
  const active = !!activeElement && activeElement === rootElement
  const [withinMenu, setWithinMenu] = useState(false)
  const [activation, setActivation] = useState(0)
  const [openedIn, setOpenedIn] = useState<number | null>(null)
  const [prevActive, setPrevActive] = useState(active)
  const isButton = as === 'button'
  const fontSize = baseValue(fontSizeProp) ?? 1

  // A new activation each time the group stops being active, so a submenu closes when the pointer
  // or the keys leave the group, and does not reopen on its own when they come back
  if (active !== prevActive) {
    setPrevActive(active)
    if (!active) setActivation((current) => current + 1)
  }

  const childMenuOpen = active && openedIn === activation
  const pressed = childMenuOpen && withinMenu

  const handleMouseEnter = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      setWithinMenu(false)
      onItemMouseEnter(event)
      startTransition(() => setOpenedIn(activation))
    },
    [activation, onItemMouseEnter],
  )

  const handleMenuKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key !== 'ArrowLeft') return
      event.stopPropagation()
      startTransition(() => setOpenedIn(null))
      requestAnimationFrame(() => rootElement?.focus())
    },
    [rootElement],
  )

  const handleClick = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      onClick?.(event)
      setWithinMenu(false)
      onItemMouseEnter(event)
      startTransition(() => {
        setShouldFocus('first')
        setOpenedIn(activation)
      })
    },
    [activation, onClick, onItemMouseEnter],
  )

  const handleChildItemClick = useCallback(() => {
    startTransition(() => setOpenedIn(null))
    onItemClick?.()
  }, [onItemClick])

  const handleMenuMouseEnter = useCallback(() => setWithinMenu(true), [])

  useEffect(() => mount(rootElement), [mount, rootElement])

  useEffect(() => {
    if (!shouldFocus) return undefined
    const rafId = requestAnimationFrame(() => setShouldFocus(null))
    return () => cancelAnimationFrame(rafId)
  }, [shouldFocus])

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      const target = event.currentTarget
      if (document.activeElement === target && event.key === 'ArrowRight') {
        setWithinMenu(true)
        onItemMouseEnter(event)
        startTransition(() => {
          setShouldFocus('first')
          setOpenedIn(activation)
        })
      }
    },
    [activation, onItemMouseEnter],
  )

  const handleRef = useCallback(
    (element: HTMLElement | null) => {
      setRootElement(element)
      setRef(forwardedRef, element)
    },
    [forwardedRef],
  )

  const paddingClassName = propsClassName({padding}, paddingDefs)
  const gapClassName = propsClassName({gap}, gapDefs)
  const shape = resolveProps({radius, className, style}, shapeDefs)
  const Component: ElementType = as

  return (
    <>
      <Component
        data-ui="MenuGroup"
        {...rest}
        aria-pressed={isButton ? pressed : undefined}
        data-as={typeof as === 'string' ? as : undefined}
        data-pressed={!isButton && pressed ? '' : undefined}
        data-selected={!pressed && active ? '' : undefined}
        data-disabled={disabled ? '' : undefined}
        data-tone={disabled ? 'default' : tone}
        className={clsx(menuItem, selectableTone[disabled ? 'default' : tone], shape.className)}
        style={shape.style}
        disabled={disabled}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onMouseEnter={handleMouseEnter}
        ref={handleRef}
        tabIndex={-1}
        type={isButton ? 'button' : undefined}
      >
        <span className={clsx(menuItemContent, paddingClassName, gapClassName)}>
          {icon && (
            <span className={clsx(textStyle, menuItemIcon)} data-size={fontSize}>
              {renderIcon(icon)}
            </span>
          )}
          <span className={clsx(textStyle, menuItemText)} data-size={fontSize} data-weight="medium">
            <span className={menuItemEllipsis}>{text}</span>
          </span>
          <span className={clsx(textStyle, menuItemIcon)} data-size={fontSize}>
            <ChevronRightIcon />
          </span>
        </span>
      </Component>
      <MenuPopover
        anchorElement={rootElement}
        defaultPlacement="right-start"
        open={childMenuOpen}
        popover={{'data-ui': 'MenuGroup__popover', ...popover}}
      >
        <Menu
          {...menuProps}
          onClickOutside={onClickOutside}
          onEscape={onEscape}
          onItemClick={handleChildItemClick}
          onKeyDown={handleMenuKeyDown}
          onMouseEnter={handleMenuMouseEnter}
          registerElement={registerElement}
          shouldFocus={shouldFocus}
        >
          {children}
        </Menu>
      </MenuPopover>
    </>
  )
}
