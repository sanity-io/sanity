import {clsx} from 'clsx'
import {
  type ElementType,
  type MouseEvent,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useState,
} from 'react'

import {MenuContext} from '../../_singletons/context/MenuContext'
import {
  gapDefs,
  paddingDefs,
  type PaddingProps,
  resolveProps,
  shapeDefs,
  type Responsive,
  type Space,
  type Radius,
} from '../props'
import {
  hotkey,
  hotkeys as hotkeysStyle,
  menuItem,
  menuItemChildren,
  menuItemContent,
  menuItemEllipsis,
  menuItemIcon,
  menuItemText,
} from './MenuItem.css'
import {selectableTone} from './selectableTone.css'
import {text as textStyle} from './text.css'
import {type MenuTone, type PolymorphicProps} from './types'
import {baseValue, propsClassName, renderIcon, setRef} from './utils'

/** @public */
export interface MenuItemOwnProps extends PaddingProps {
  /** The size of the text, 0 to 4. A responsive array contributes its first value */
  fontSize?: number | number[]
  gap?: Responsive<Space>
  hotkeys?: string[]
  icon?: ElementType | ReactNode
  iconRight?: ElementType | ReactNode
  pressed?: boolean
  radius?: Responsive<Radius>
  /** Makes this the item the menu starts on, instead of the first or the last */
  selected?: boolean
  text?: ReactNode
  tone?: MenuTone
}

/** @public */
export type MenuItemProps<E extends ElementType = 'button'> = PolymorphicProps<MenuItemOwnProps, E>

/**
 * A row of a `Menu`: a button, or a link when `as="a"` (or a link component).
 *
 * @public
 */
export function MenuItem<E extends ElementType = 'button'>(props: MenuItemProps<E>) {
  const {
    as = 'button',
    children,
    className,
    disabled,
    fontSize: fontSizeProp = 1,
    gap = 3,
    hotkeys,
    icon,
    iconRight,
    onClick,
    onMouseEnter,
    onMouseLeave,
    padding = 3,
    paddingBottom,
    paddingLeft,
    paddingRight,
    paddingTop,
    paddingX,
    paddingY,
    pressed,
    radius = 2,
    ref: forwardedRef,
    selected,
    style,
    text,
    tone = 'default',
    ...rest
  } = props as MenuItemProps<ElementType>

  const menu = use(MenuContext)
  if (!menu) throw new Error('MenuItem: it must be rendered in a Menu')
  const {activeElement, mount, onItemClick, onItemMouseEnter, onItemMouseLeave} = menu

  const [rootElement, setRootElement] = useState<HTMLElement | null>(null)
  const active = !!activeElement && activeElement === rootElement
  const isButton = as === 'button'
  const fontSize = baseValue(fontSizeProp) ?? 1

  useEffect(() => mount(rootElement, selected), [mount, rootElement, selected])

  const handleRef = useCallback(
    (element: HTMLElement | null) => {
      setRootElement(element)
      setRef(forwardedRef, element)
    },
    [forwardedRef],
  )

  const handleClick = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      if (disabled) return
      onClick?.(event)
      onItemClick?.()
    },
    [disabled, onClick, onItemClick],
  )

  const handleMouseEnter = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      onMouseEnter?.(event)
      onItemMouseEnter(event)
    },
    [onItemMouseEnter, onMouseEnter],
  )

  const handleMouseLeave = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      onMouseLeave?.(event)
      onItemMouseLeave(event)
    },
    [onItemMouseLeave, onMouseLeave],
  )

  const paddingProps = {
    padding,
    paddingX,
    paddingY,
    paddingTop,
    paddingRight,
    paddingBottom,
    paddingLeft,
  }
  const paddingClassName = propsClassName(paddingProps, paddingDefs)
  const gapClassName = propsClassName({gap}, gapDefs)
  const shape = resolveProps({radius, className, style}, shapeDefs)

  const Component: ElementType = as

  return (
    <Component
      data-ui="MenuItem"
      role="menuitem"
      {...rest}
      aria-pressed={isButton ? pressed : undefined}
      data-as={typeof as === 'string' ? as : undefined}
      data-pressed={pressed ? '' : undefined}
      data-selected={active ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      data-tone={disabled ? 'default' : tone}
      className={clsx(menuItem, selectableTone[disabled ? 'default' : tone], shape.className)}
      style={shape.style}
      disabled={disabled}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      ref={handleRef}
      tabIndex={-1}
      type={isButton ? 'button' : undefined}
    >
      {(icon || text || iconRight || hotkeys) && (
        <span className={clsx(menuItemContent, paddingClassName, gapClassName)}>
          {icon && (
            <span className={clsx(textStyle, menuItemIcon)} data-size={fontSize}>
              {renderIcon(icon)}
            </span>
          )}
          {text && (
            <span
              className={clsx(textStyle, menuItemText)}
              data-size={fontSize}
              data-weight="medium"
            >
              <span className={menuItemEllipsis}>{text}</span>
            </span>
          )}
          {hotkeys && (
            <span className={hotkeysStyle} data-ui="Hotkeys">
              {hotkeys.map((key, index) => (
                // oxlint-disable-next-line no-array-index-key -- a key can repeat in a chord
                <kbd className={hotkey} data-ui="KBD" key={index}>
                  {key}
                </kbd>
              ))}
            </span>
          )}
          {iconRight && (
            <span className={clsx(textStyle, menuItemIcon)} data-size={fontSize}>
              {renderIcon(iconRight)}
            </span>
          )}
        </span>
      )}
      {children && <span className={clsx(menuItemChildren, paddingClassName)}>{children}</span>}
    </Component>
  )
}
