import {Badge} from '@astryxdesign/core/Badge'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ElementType,
  type MouseEventHandler,
  type ReactNode,
  type Ref,
  useMemo,
} from 'react'

import {Hotkeys} from '../../core/components/Hotkeys'
import {type IconLike, renderIcon} from '../_shared/icon'
import {selectableVars} from '../_shared/selectable'
import {spacePx} from '../_shared/space'
import {type StateTone} from '../_shared/tones'
import {Tooltip, type TooltipProps} from '../tooltip/Tooltip'

const styles = stylex.create({
  row: {
    appearance: 'none',
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    margin: 0,
    borderWidth: 0,
    borderRadius: primitives['--sanity-radius-2'],
    cursor: 'pointer',
    font: 'inherit',
    outline: 'none',
    textAlign: 'start',
    textDecoration: 'none',
    backgroundColor: {
      'default': 'var(--_sel-bg)',
      ':hover': 'var(--_sel-hovered-bg)',
      ':focus': 'var(--_sel-hovered-bg)',
      ':active': 'var(--_sel-pressed-bg)',
    },
    color: {
      'default': 'var(--_sel-fg)',
      ':hover': 'var(--_sel-hovered-fg)',
      ':focus': 'var(--_sel-hovered-fg)',
      ':active': 'var(--_sel-pressed-fg)',
    },
  },
  disabled: {
    cursor: 'default',
  },
  content: {
    alignItems: 'center',
    display: 'flex',
    gap: primitives['--sanity-space-2'],
    minWidth: 0,
    width: '100%',
  },
  // The width of the glyph box of the icon slot, which MenuLeadingColumn shares
  icon: {
    alignItems: 'center',
    color: 'var(--_sel-icon)',
    display: 'flex',
    flex: 'none',
    height: '21px',
    justifyContent: 'center',
    width: '21px',
  },
  iconGap: {
    marginInlineEnd: primitives['--sanity-space-1'],
  },
  // Previews are 25x25
  preview: {
    alignItems: 'center',
    display: 'flex',
    flex: 'none',
    height: '25px',
    justifyContent: 'center',
    overflow: 'hidden',
    width: '25px',
  },
  previewDisabled: {
    opacity: 0.25,
  },
  texts: {
    display: 'flex',
    flexBasis: '0%',
    flexDirection: 'column',
    flexGrow: 1,
    gap: primitives['--sanity-space-2'],
    minWidth: 0,
  },
  textsWithSubtitle: {
    gap: primitives['--sanity-space-1'],
  },
  // Pixels, to make the title and subtitle align with the icon
  subtitle: {
    marginTop: '2px',
  },
  trailing: {
    alignItems: 'center',
    display: 'flex',
    flex: 'none',
    gap: primitives['--sanity-space-3'],
    marginInlineStart: primitives['--sanity-space-3'],
  },
  trailingIcon: {
    alignItems: 'center',
    color: 'var(--_sel-icon)',
    display: 'flex',
    height: '21px',
    justifyContent: 'center',
    width: '21px',
  },
  trimBlock: {
    marginBlock: '-4px',
  },
})

function preventDefault(event: {preventDefault: () => void}) {
  event.preventDefault()
}

/** @internal */
export type MenuItemOwnProps<E extends ElementType = 'button'> = {
  /** The element or component the row renders as, such as `'a'` or a router link. */
  as?: E
  badgeText?: string
  /**
   * Usage of `children` is not supported: render your own row instead.
   */
  children?: undefined
  disabled?: boolean
  hotkeys?: string[]
  icon?: IconLike
  iconRight?: IconLike
  onClick?: MouseEventHandler<HTMLElement>
  /** `@sanity/ui` 4 spacing indices for the padding of the row. */
  padding?: number
  paddingRight?: number
  pressed?: boolean
  /**
   * Previews should be 25x25.
   */
  preview?: ReactNode
  /**
   * Optional render callback which receives menu item content.
   */
  renderMenuItem?: (menuItemContent: React.JSX.Element) => ReactNode
  selected?: boolean
  text?: string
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
  ref?: Ref<HTMLElement>
}

/** @internal */
export type MenuItemProps<E extends ElementType = 'button'> = MenuItemOwnProps<E> &
  Omit<ComponentPropsWithoutRef<E>, keyof MenuItemOwnProps>

/**
 * Customized menu item that restricts usage of `children` to encourage simple, single line menu
 * items.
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
  as,
  badgeText,
  children: childrenProp,
  disabled,
  hotkeys,
  icon: IconComponent,
  iconRight: IconRightComponent,
  onClick,
  padding,
  paddingRight,
  pressed,
  preview = null,
  renderMenuItem,
  selected,
  text,
  tone = 'default',
  tooltipProps,
  className,
  style,
  __unstable_subtitle,
  __unstable_space,
  ...rest
}: MenuItemProps<E>) {
  const menuItemContent = useMemo(() => {
    return (
      <div {...stylex.props(styles.content)}>
        {preview && (
          <div
            {...stylex.props(styles.preview, disabled ? styles.previewDisabled : null)}
            style={{paddingInlineEnd: __unstable_space ? spacePx(1) : undefined}}
          >
            {preview}
          </div>
        )}
        {IconComponent && (
          <div {...stylex.props(styles.icon, styles.iconGap)}>
            {renderIcon(IconComponent, {size: 'md'})}
          </div>
        )}
        {text && (
          <div
            {...stylex.props(styles.texts, __unstable_subtitle ? styles.textsWithSubtitle : null)}
          >
            <Text
              color="inherit"
              hasTruncateTooltip={false}
              maxLines={1}
              type="label"
              weight="medium"
            >
              {text}
            </Text>
            {__unstable_subtitle && (
              <div {...stylex.props(styles.subtitle)}>
                <Text
                  color="inherit"
                  hasTruncateTooltip={false}
                  maxLines={1}
                  size="xsm"
                  type="label"
                  weight="medium"
                >
                  {__unstable_subtitle}
                </Text>
              </div>
            )}
          </div>
        )}
        {(badgeText || hotkeys || IconRightComponent) && (
          <div {...stylex.props(styles.trailing)}>
            {hotkeys && (
              <span {...stylex.props(styles.trimBlock)}>
                <Hotkeys keys={hotkeys} />
              </span>
            )}

            {badgeText && (
              <span {...stylex.props(styles.trimBlock)}>
                <Badge label={badgeText} />
              </span>
            )}

            {IconRightComponent && (
              <div {...stylex.props(styles.trailingIcon)}>
                {renderIcon(IconRightComponent, {size: 'md'})}
              </div>
            )}
          </div>
        )}
      </div>
    )
  }, [
    preview,
    disabled,
    __unstable_space,
    IconComponent,
    text,
    __unstable_subtitle,
    badgeText,
    hotkeys,
    IconRightComponent,
  ])

  const href = (rest as {href?: string}).href
  const Element: ElementType = as ?? (href ? 'a' : 'button')
  const {className: rowClassName, style: rowStyle} = stylex.props(
    styles.row,
    disabled ? styles.disabled : null,
  )

  const rowPadding: CSSProperties = {
    paddingBlock: padding !== undefined ? spacePx(padding) : preview ? spacePx(1) : spacePx(3),
    paddingInlineStart:
      padding !== undefined ? spacePx(padding) : preview ? spacePx(1) : spacePx(3),
    paddingInlineEnd: paddingRight !== undefined ? spacePx(paddingRight) : spacePx(3),
  }

  const children = (
    <Element
      aria-disabled={disabled || undefined}
      data-disabled={disabled ? 'true' : undefined}
      data-pressed={pressed ? '' : undefined}
      data-selected={selected ? '' : undefined}
      data-ui="MenuItem"
      disabled={Element === 'button' ? disabled : undefined}
      role="menuitem"
      tabIndex={-1}
      type={Element === 'button' ? 'button' : undefined}
      {...rest}
      onClick={disabled ? preventDefault : onClick}
      className={[rowClassName, className].filter(Boolean).join(' ')}
      ref={ref}
      style={{
        ...rowStyle,
        ...selectableVars('selectable', tone, {disabled, pressed, selected, transparent: true}),
        ...rowPadding,
        ...style,
      }}
    >
      {typeof childrenProp === 'undefined' && typeof renderMenuItem === 'function'
        ? renderMenuItem(menuItemContent)
        : menuItemContent}
    </Element>
  )

  if (tooltipProps) {
    return (
      <Tooltip content={tooltipProps?.content} portal {...tooltipProps}>
        {/* This div is needed to make the tooltip work in disabled menu items */}
        <div>{children}</div>
      </Tooltip>
    )
  }

  return children
}
