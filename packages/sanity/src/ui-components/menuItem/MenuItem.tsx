import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps, type ElementType, type ReactNode, useMemo} from 'react'

import {Hotkeys} from '../../core/components/Hotkeys'
import {
  Badge,
  Box,
  Flex,
  Icon,
  type IconProps,
  MenuItem as KitMenuItem,
  type MenuItemProps as KitMenuItemProps,
  Text,
} from '../../kit'
import {type MenuItemOwnProps as KitMenuItemOwnProps} from '../../kit/menu/MenuItem'
import {Tooltip, type TooltipProps} from '../tooltip/Tooltip'

const styles = stylex.create({
  // Using px value here to make title/subtitles align with icon
  subtitleText: {
    marginTop: 2,
  },

  previewWrapper: {
    height: 25,
    width: 25,
    overflow: 'hidden',
  },

  content: {
    minWidth: 0,
    flexGrow: 1,
  },

  icon: {
    marginInline: '-0.375rem',
    marginBlock: '-0.5rem',
    color: 'var(--item-icon-color, currentcolor)',
  },

  iconRight: {
    margin: '-0.375rem',
    color: 'var(--item-icon-color, currentcolor)',
  },

  hotkeys: {
    marginTop: -4,
    marginBottom: -4,
  },

  badge: {
    marginTop: -4,
    marginBottom: -4,
  },

  // The item sets its text colour for its tone and state, and `--item-muted-fg-color` for the
  // muted text on it
  title: {
    color: 'inherit',
  },

  subtitle: {
    color: 'var(--item-muted-fg-color)',
  },

  withPreview: {
    paddingBlock: primitives['--sanity-space-1'],
    paddingLeft: primitives['--sanity-space-1'],
    paddingRight: primitives['--sanity-space-3'],
  },

  disabledPreview: {
    opacity: 0.25,
  },
})

const FONT_SIZE = 1
const SUBTITLE_FONT_SIZE = 0

/** @internal */
export type MenuItemProps<E extends ElementType = 'button'> = MenuItemOwnProps &
  Omit<ComponentProps<E>, keyof MenuItemOwnProps | 'as'> & {as?: E}

type MenuItemOwnProps = Omit<KitMenuItemOwnProps, 'icon' | 'iconRight' | 'text'> & {
  badgeText?: string
  /**
   * Usage of `children` is not supported, import `MenuItem` from the kit instead.
   */
  children?: undefined
  disabled?: boolean
  icon?: KitMenuItemOwnProps['icon']
  iconRight?: KitMenuItemOwnProps['iconRight']
  /**
   * Previews should be 25x25.
   */
  preview?: ReactNode
  /**
   * Optional render callback which receives menu item content.
   */
  renderMenuItem?: (menuItemContent: React.JSX.Element) => ReactNode
  text?: string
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

/**
 * Customized Studio kit <MenuItem> that restricts usage of `children` to encourage simple,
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
  disabled,
  hotkeys,
  icon: IconComponent,
  iconRight: IconRightComponent,
  preview = null,
  renderMenuItem,
  text,
  tooltipProps,
  __unstable_subtitle,
  __unstable_space,
  xstyle,
  ...rest
}: MenuItemProps<E>) {
  const menuItemContent = useMemo(() => {
    return (
      <Flex alignItems="center" gap={2} xstyle={styles.content}>
        {preview && (
          <Box
            xstyle={[styles.previewWrapper, disabled && styles.disabledPreview]}
            paddingRight={__unstable_space ? 1 : 0}
          >
            <Flex alignItems="center" height="100%" justifyContent="center">
              {preview}
            </Flex>
          </Box>
        )}
        {IconComponent && (
          <Box paddingRight={1}>
            <Icon size={FONT_SIZE} icon={IconComponent as IconProps['icon']} xstyle={styles.icon} />
          </Box>
        )}
        {text && (
          <Flex
            flexBasis="0%"
            flexGrow={1}
            gap={__unstable_subtitle ? 1 : 2}
            flexDirection="column"
          >
            <Text
              size={FONT_SIZE}
              truncate={1}
              weight="medium"
              as="div"
              trim={true}
              xstyle={styles.title}
            >
              {text}
            </Text>
            {__unstable_subtitle && (
              <Text
                xstyle={[styles.subtitleText, styles.subtitle]}
                size={SUBTITLE_FONT_SIZE}
                truncate={1}
                weight="medium"
                muted
                as="div"
                trim={true}
              >
                {__unstable_subtitle}
              </Text>
            )}
          </Flex>
        )}
        {(badgeText || hotkeys || IconRightComponent) && (
          <Flex alignItems="center" gap={3} marginLeft={3}>
            {hotkeys && <Hotkeys keys={hotkeys} {...stylex.props(styles.hotkeys)} />}

            {badgeText && (
              <Badge fontSize={0} xstyle={styles.badge}>
                {badgeText}
              </Badge>
            )}

            {IconRightComponent && (
              <Icon
                size={FONT_SIZE}
                icon={IconRightComponent as IconProps['icon']}
                xstyle={styles.iconRight}
              />
            )}
          </Flex>
        )}
      </Flex>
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

  const children = (
    <KitMenuItem
      disabled={disabled}
      padding={3}
      ref={ref}
      xstyle={[preview ? styles.withPreview : undefined, xstyle]}
      {...(rest as KitMenuItemProps)}
    >
      {typeof childrenProp === 'undefined' && typeof renderMenuItem === 'function'
        ? renderMenuItem(menuItemContent)
        : menuItemContent}
    </KitMenuItem>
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
