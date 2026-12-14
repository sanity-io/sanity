import {Badge, Box, Flex, Icon, type IconProps, Menu as UIMenu} from '@sanity/ui'
import {
  type ComponentPropsWithoutRef,
  type ElementType,
  type MouseEvent,
  type ReactNode,
  type Ref,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react'

import {Hotkeys} from '../../core/components/Hotkeys'
import {composeRefs} from '../hooks/composeRefs'
import {type CardTone, type StateTone} from '../tones/tones'
import {Tooltip, type TooltipProps} from '../tooltip/Tooltip'
import {disabledItem, previewWrapper} from './MenuItem.css'

const FONT_SIZE = 1

/** @internal */
export type MenuItemProps<E extends ElementType = 'button'> = Omit<
  ComponentPropsWithoutRef<E>,
  'as' | 'children' | 'ref'
> & {
  /** The element or component to render. Defaults to a `button`. */
  as?: E
  badgeText?: string
  /**
   * Usage of `children` is not supported, import `Menu.Button` from `ui5` instead.
   */
  children?: undefined
  disabled?: boolean
  hotkeys?: string[]
  icon?: ElementType | ReactNode
  iconRight?: ElementType | ReactNode
  /**
   * Previews should be 25x25.
   */
  preview?: ReactNode
  /**
   * Optional render callback which receives menu item content.
   */
  renderMenuItem?: (menuItemContent: React.JSX.Element) => ReactNode
  ref?: Ref<HTMLElement>
  /** Marks the row as the current choice. */
  selected?: boolean
  /**
   * The role of the row. `@sanity/ui` 5 draws every row as `menuitem`; a row that is one of a
   * choice (`menuitemradio`) or a toggle (`menuitemcheckbox`) takes its role from here.
   */
  role?: 'menuitem' | 'menuitemradio' | 'menuitemcheckbox'
  /** Marks the row as a toggle that is on. */
  pressed?: boolean
  text?: string
  /**
   * Colours the row's text. `primary` has no `@sanity/ui` 5 tone, so it draws like the default.
   */
  tone?: StateTone
  tooltipProps?: TooltipProps | null
  /**
   * Optional subtitle prop for the menu item.
   * While not recommended, it is utilized for the workspace menu button.
   */
  __unstable_subtitle?: string
  /**
   * An optional property to adjust spacing in the preview between the icon and the text.
   * Not recommended, but is applied to the workspace menu button..
   */
  __unstable_space?: number
}

function toneClassName(tone: CardTone | undefined): string | undefined {
  if (!tone || tone === 'default' || tone === 'primary' || tone === 'transparent') return undefined
  return `sui-tone-${tone}`
}

/**
 * Customized Sanity UI <MenuItem> that restricts usage of `children` to encourage simple,
 * single line menu items.
 *
 * The workspace menu button needed a subtitle - hence, the StudioUI MenuIten now takes a subtitle prop.
 * This is only an escape hatch for the workspace menu button and is not recommended for general use.
 *
 * It also accepts a prop to attach tooltips as well as custom badges too.
 *
 * @internal
 */
export function MenuItem<E extends ElementType = 'button'>({
  ref,
  badgeText,
  children: childrenProp,
  className,
  disabled,
  hotkeys,
  icon: IconComponent,
  iconRight: IconRightComponent,
  pressed,
  preview = null,
  renderMenuItem,
  role,
  selected,
  text,
  tone,
  tooltipProps,
  __unstable_subtitle,
  __unstable_space,
  ...rest
}: MenuItemProps<E>) {
  const start = useMemo(() => {
    if (!preview && !IconComponent) return undefined
    return (
      <Flex alignItems="center" gap={2}>
        {preview && (
          <Box
            className={previewWrapper}
            style={{opacity: disabled ? 0.25 : undefined}}
            paddingRight={__unstable_space ? 1 : 0}
          >
            <Flex alignItems="center" height="100%" justifyContent="center">
              {preview}
            </Flex>
          </Box>
        )}
        {IconComponent && (
          <Icon size={FONT_SIZE} icon={IconComponent as IconProps['icon']} trim={true} />
        )}
      </Flex>
    )
  }, [IconComponent, __unstable_space, disabled, preview])

  const end = useMemo(() => {
    if (!hotkeys && !badgeText && !IconRightComponent) return undefined
    return (
      <Flex alignItems="center" gap={3}>
        {hotkeys && <Hotkeys keys={hotkeys} />}
        {badgeText && <Badge density="compact" text={badgeText} />}
        {IconRightComponent && (
          <Icon size={FONT_SIZE} icon={IconRightComponent as IconProps['icon']} trim={true} />
        )}
      </Flex>
    )
  }, [IconRightComponent, badgeText, hotkeys])

  const customContent =
    typeof childrenProp === 'undefined' && typeof renderMenuItem === 'function'
      ? renderMenuItem(
          <Flex alignItems="center" gap={2}>
            {start}
            {text}
            {end}
          </Flex>,
        )
      : undefined

  // A disabled row stays focusable, as the menu pattern wants, so that the arrow keys move past it
  // instead of stopping at it. `onClick` is not called for it.
  const {onClick} = rest as {onClick?: (event: MouseEvent<HTMLElement>) => void}

  const rowRef = useRef<HTMLElement | null>(null)
  const rowRefs = useMemo(() => composeRefs<HTMLElement>(rowRef, ref), [ref])

  // `@sanity/ui` sets the role after the props, so it can only be changed on the element
  useLayoutEffect(() => {
    const row = rowRef.current
    if (!row || !role || role === 'menuitem') return undefined
    row.setAttribute('role', role)
    return () => row.setAttribute('role', 'menuitem')
  }, [role])

  const children = (
    <UIMenu.Button
      {...(rest as object)}
      aria-disabled={disabled || undefined}
      className={
        [toneClassName(tone), disabled && disabledItem, className].filter(Boolean).join(' ') ||
        undefined
      }
      current={selected || pressed}
      data-disabled={disabled ? '' : undefined}
      data-pressed={pressed || undefined}
      data-selected={selected || undefined}
      data-ui-menu-item=""
      onClick={
        disabled
          ? (event: MouseEvent<HTMLElement>) => {
              event.preventDefault()
            }
          : onClick
      }
      end={customContent === undefined ? end : undefined}
      ref={rowRefs as Ref<HTMLButtonElement>}
      start={customContent === undefined ? start : undefined}
      subtext={__unstable_subtitle}
      text={customContent === undefined ? text : undefined}
    >
      {customContent}
    </UIMenu.Button>
  )

  if (tooltipProps) {
    return (
      <Tooltip content={tooltipProps?.content} {...tooltipProps}>
        {/* This div is needed to make the tooltip work in disabled menu items */}
        <div>{children}</div>
      </Tooltip>
    )
  }

  return children
}
