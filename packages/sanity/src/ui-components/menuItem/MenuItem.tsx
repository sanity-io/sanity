/* oxlint-disable no-restricted-imports */
import {Badge} from '@sanity/ui'
import {MenuItem as UIMenuItem, type MenuItemProps as UIMenuItemProps} from '@sanity/ui/menu'
import * as stylex from '@stylexjs/stylex'
import {type ElementType, type ReactNode, useMemo} from 'react'
import {Text, Flex, Box, Icon, type IconProps} from 'ui5'

import {Hotkeys} from '../../core/components/Hotkeys'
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
})

const FONT_SIZE = 1
const SUBTITLE_FONT_SIZE = 0

/** @internal */
export type MenuItemProps<E extends ElementType = 'button'> = Omit<
  UIMenuItemProps<E>,
  'children' | 'icon' | 'iconRight' | 'text'
> & {
  badgeText?: string
  /**
   * Usage of `children` is not supported, import `MenuItem` from `@sanity/ui` instead.
   */
  children?: undefined
  disabled?: boolean
  icon?: UIMenuItemProps['icon']
  iconRight?: UIMenuItemProps['iconRight']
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
  ...rest
}: MenuItemProps<E>) {
  const menuItemContent = useMemo(() => {
    return (
      <Flex alignItems="center" gap={2}>
        {preview && (
          <Box
            className={stylex.props(styles.previewWrapper).className}
            style={{opacity: disabled ? 0.25 : undefined}}
            paddingRight={__unstable_space ? 1 : 0}
          >
            <Flex alignItems="center" height="100%" justifyContent="center">
              {preview}
            </Flex>
          </Box>
        )}
        {IconComponent && (
          <Box paddingRight={1}>
            <Icon
              size={FONT_SIZE}
              icon={IconComponent as IconProps['icon']}
              style={{
                marginInline: '-0.375rem',
                marginBlock: '-0.5rem',
                color: 'var(--card-icon-color)',
              }}
            />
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
              style={{color: 'var(--card-fg-color)'}}
            >
              {text}
            </Text>
            {__unstable_subtitle && (
              <Text
                className={stylex.props(styles.subtitleText).className}
                size={SUBTITLE_FONT_SIZE}
                truncate={1}
                weight="medium"
                muted
                as="div"
                trim={true}
                style={{color: 'var(--card-muted-fg-color)'}}
              >
                {__unstable_subtitle}
              </Text>
            )}
          </Flex>
        )}
        {(badgeText || hotkeys || IconRightComponent) && (
          <Flex alignItems="center" gap={3} marginLeft={3}>
            {hotkeys && <Hotkeys keys={hotkeys} style={{marginTop: -4, marginBottom: -4}} />}

            {badgeText && (
              <Badge fontSize={0} style={{marginTop: -4, marginBottom: -4}}>
                {badgeText}
              </Badge>
            )}

            {IconRightComponent && (
              <Icon
                size={FONT_SIZE}
                icon={IconRightComponent as IconProps['icon']}
                style={{margin: '-0.375rem', color: 'var(--card-icon-color)'}}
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
    <UIMenuItem
      disabled={disabled}
      paddingLeft={preview ? 1 : 3}
      paddingRight={3}
      paddingY={preview ? 1 : 3}
      ref={ref}
      // UIMenuItem is not invoked with E, so forwarded `as` props need a wide cast.
      {...(rest as UIMenuItemProps)}
    >
      {typeof childrenProp === 'undefined' && typeof renderMenuItem === 'function'
        ? renderMenuItem(menuItemContent)
        : menuItemContent}
    </UIMenuItem>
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
