import {semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {ArrowTopRightIcon} from '@sanity/icons/ArrowTopRight'
import {type DefinedTelemetryLog} from '@sanity/telemetry'
import {useTelemetry} from '@sanity/telemetry/react'
import * as stylex from '@stylexjs/stylex'
import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type RefAttributes,
  useCallback,
  useRef,
  useState,
} from 'react'
import {type IntentParameters, useIntentLink} from 'sanity/router'

import {Box, Flex, IconButton, useTheme_v2, type FlexProps} from '../../../kit'
import {Tooltip} from '../../../ui-components/tooltip/Tooltip'

/**
 * The link shows on the active row only: the row whose menu item is `data-selected` or, as the menu
 * marks the item under the pointer or with keyboard focus, `data-highlighted`, or whose link is hovered (hovering the link ends the
 * item's own hover, since the link lies outside it) or has keyboard focus.
 */
const ROW_ITEM_SELECTED =
  ':is([data-detail-link-row]:has([data-ui="MenuItem"]:is([data-selected], [data-highlighted])) *)'

const styles = stylex.create({
  /**
   * Lays the link over the end of its row's menu item, which reserves that space with
   * `renderWithDetailLinkSpace`. The caller's padding mirrors the menu item's own, so the link
   * covers the reserved space.
   *
   * Devices without hover always show it: an invisible link would still take taps.
   */
  detailLinkContainer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
    opacity: {
      'default': 0,
      [ROW_ITEM_SELECTED]: 1,
      ':has(:hover)': 1,
      ':has(:focus-visible)': 1,
      '@media (hover: none)': 1,
    },
  },
  /**
   * Only the link takes the pointer, so the container's padding still belongs to the menu item.
   *
   * The button draws its own box from its text colour: a 1px border and a faint fill, so it
   * reads as a separate button on the row rather than part of the row's own click target. Both
   * mix `currentColor`, so the box follows the arrow onto every row state (hovered, selected) in
   * light and dark mode, and the hover fill is a little stronger.
   *
   * While the menu marks the row's item selected, the arrow takes the item's text colour,
   * `--detail-link-selected-fg`, at rest and on hover. A menu marks its active item selected (the
   * one under the pointer or keyboard focus), not only the selected perspective, so this follows
   * the attribute. The focus ring takes it too: the default ring is the accent colour, the colour
   * of the selected row's fill, so it would vanish there. The row's text colour stays at 3:1 or
   * more against that fill.
   */
  detailLink: {
    'pointerEvents': 'auto',
    '--card-fg-color': {
      'default': semantic['--sanity-color-bleed-default-enabled-fg'],
      [ROW_ITEM_SELECTED]: 'var(--detail-link-selected-fg)',
      ':hover': {
        default: semantic['--sanity-color-bleed-default-hovered-fg'],
        [ROW_ITEM_SELECTED]: 'var(--detail-link-selected-fg)',
      },
      ':active': {
        default: semantic['--sanity-color-bleed-default-pressed-fg'],
        [ROW_ITEM_SELECTED]: 'var(--detail-link-selected-fg)',
      },
    },
    '--card-icon-color': {
      'default': semantic['--sanity-color-bleed-default-enabled-icon'],
      [ROW_ITEM_SELECTED]: 'var(--detail-link-selected-fg)',
      ':hover': {
        default: semantic['--sanity-color-bleed-default-hovered-icon'],
        [ROW_ITEM_SELECTED]: 'var(--detail-link-selected-fg)',
      },
      ':active': {
        default: semantic['--sanity-color-bleed-default-pressed-icon'],
        [ROW_ITEM_SELECTED]: 'var(--detail-link-selected-fg)',
      },
    },
    'backgroundColor': {
      'default': 'color-mix(in srgb, currentColor 8%, transparent)',
      ':hover': 'color-mix(in srgb, currentColor 16%, transparent)',
      ':active': 'color-mix(in srgb, currentColor 22%, transparent)',
    },
    'boxShadow': {
      'default': 'inset 0 0 0 1px color-mix(in srgb, currentColor 30%, transparent)',
      ':focus-visible': {
        default:
          'inset 0 0 0 1px color-mix(in srgb, currentColor 30%, transparent), 0 0 0 1px var(--card-bg-color), 0 0 0 3px var(--card-focus-ring-color)',
        [ROW_ITEM_SELECTED]:
          'inset 0 0 0 1px color-mix(in srgb, currentColor 30%, transparent), 0 0 0 1px var(--card-bg-color), 0 0 0 3px var(--detail-link-selected-fg)',
      },
    },
  },
  /**
   * Reserves the link's width only; the container places the link vertically. 25px is an
   * `IconButton` with `padding={1}` (a 17px icon box and 4px padding on each side);
   * `PerspectiveDetailLink.browser.test.tsx` checks the two stay equal.
   */
  detailLinkSpace: {
    width: 25,
    height: 0,
  },
})

/**
 * The arrow is the icon for opening content in another view; tertiary is the quiet level for a
 * secondary action in a row. `detailLinkSpace` reserves this button's width.
 */
const LINK_BUTTON_PROPS = {icon: ArrowTopRightIcon, level: 'tertiary', padding: 1} as const

type PaddingProps = Pick<
  FlexProps,
  | 'padding'
  | 'paddingX'
  | 'paddingY'
  | 'paddingTop'
  | 'paddingRight'
  | 'paddingBottom'
  | 'paddingLeft'
>

/**
 * Wires a perspective menu item to the detail link next to it.
 *
 * The link is not a menu item, so the menu's arrow keys keep moving between menu items only. The
 * right arrow key moves focus from the item to its link and the left arrow key back; the other
 * keys still reach the menu, which moves on from the item, because focusing the link leaves it
 * as the menu's active item.
 *
 * `selected` is whether the row's perspective is the selected one.
 *
 * The link shows on the active row only, in CSS (`detailLinkContainer`): the row whose item the
 * menu marks `data-selected` (under the pointer or keyboard focus), or whose link is hovered or
 * focused.
 */
export function usePerspectiveDetailLink({selected}: {selected: boolean}) {
  const menuItemRef = useRef<HTMLButtonElement>(null)
  const linkRef = useRef<HTMLAnchorElement>(null)
  const [linkHovered, setLinkHovered] = useState(false)

  const handleMenuItemKeyDown = useCallback((event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowRight' || !linkRef.current) return
    event.preventDefault()
    linkRef.current.focus()
  }, [])

  const handleLinkKeyDown = useCallback((event: KeyboardEvent<HTMLAnchorElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      menuItemRef.current?.focus()
    } else if (event.key === ' ') {
      event.preventDefault()
      event.currentTarget.click()
    }
  }, [])

  const handleLinkMouseEnter = useCallback(() => setLinkHovered(true), [])
  const handleLinkMouseLeave = useCallback(() => setLinkHovered(false), [])

  return {
    menuItemProps: {
      // The link lies over the item but outside it, so hovering the link ends the item's own
      // hover; `data-hovered` keeps the row highlighted. A selected row stays as it is: the
      // hover style would replace its selected fill.
      'data-hovered': linkHovered && !selected ? '' : undefined,
      'onKeyDown': handleMenuItemKeyDown,
      'ref': menuItemRef,
    },
    linkProps: {
      onKeyDown: handleLinkKeyDown,
      onMouseEnter: handleLinkMouseEnter,
      onMouseLeave: handleLinkMouseLeave,
      ref: linkRef,
    },
  }
}

/**
 * A menu closes when one of its items is clicked, but a detail link is not a menu item. Focusing
 * the menu's trigger closes it: the menu closes when focus leaves it, which is also how it handles
 * Tab, and focus ends up where a menu item click leaves it.
 *
 * Following a detail link also logs `event` with `data`.
 */
export function usePerspectiveDetailLinkTrigger<Data>(
  event: DefinedTelemetryLog<Data>,
  data: NoInfer<Data>,
) {
  const telemetry = useTelemetry()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const handleNavigate = useCallback(() => {
    telemetry.log(event, data)
    triggerRef.current?.focus()
  }, [data, event, telemetry])

  return {triggerRef, handleNavigate}
}

/**
 * Opens a perspective's detail page (a release, a variant) from its row in a perspective menu.
 *
 * Rendered next to the row's menu item rather than inside it: the menu item is a `<button>`, and
 * interactive content inside a button is invalid HTML that assistive technology never exposes.
 * The row renders `data-detail-link-row` and positions the link, and the menu item lays out its
 * content with `renderWithDetailLinkSpace`, which reserves the link's space.
 */
export function PerspectiveDetailLink(
  props: {
    'aria-label': string
    'data-testid': string
    'intent': string
    'params': IntentParameters
    'tooltip': string
    'onKeyDown': (event: KeyboardEvent<HTMLAnchorElement>) => void
    'onMouseEnter': () => void
    'onMouseLeave': () => void
    'onNavigate'?: () => void
    /** Positions the link's box within the row, as the padding does. */
    'style'?: CSSProperties
  } & PaddingProps &
    RefAttributes<HTMLAnchorElement>,
) {
  const {
    'aria-label': ariaLabel,
    'data-testid': testId,
    intent,
    params,
    tooltip,
    onKeyDown,
    onMouseEnter,
    onMouseLeave,
    onNavigate,
    ref,
    style,
    ...paddingProps
  } = props
  const {href, onClick} = useIntentLink({intent, params, onClick: onNavigate})
  const {color} = useTheme_v2()
  // The link sits beside the menu item, not in it, so it does not inherit the colour the item
  // takes when the menu marks it selected (the active item, under the pointer or keyboard focus).
  // The link's styles read the same theme value from this variable while the item is selected.
  const linkStyle = {
    '--detail-link-selected-fg': color.selectable.default.selected.fg,
  } as CSSProperties

  return (
    // Centred on the row, like the menu item's own right icon
    <Flex alignItems="center" xstyle={styles.detailLinkContainer} style={style} {...paddingProps}>
      <Tooltip portal content={tooltip} placement="bottom">
        <IconButton
          {...LINK_BUTTON_PROPS}
          aria-label={ariaLabel}
          as="a"
          data-testid={testId}
          href={href}
          onClick={onClick}
          onKeyDown={onKeyDown}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          ref={ref}
          // The link sits in a `role="menu"`, whose children must be menu items; the menu's own
          // arrow-key handling still skips it, since it is not one of the menu's registered items
          role="menuitem"
          style={linkStyle}
          xstyle={styles.detailLink}
          // Menu items leave the tab order to the menu; the right arrow key reaches the link
          tabIndex={-1}
        />
      </Tooltip>
    </Flex>
  )
}

/**
 * Lays out a menu item's content with the detail link's width reserved at its end. The space is an
 * empty box: the menu item is a `<button>`, so it cannot hold a second button to measure against.
 * Matches the studio `MenuItem`'s `renderMenuItem`.
 *
 * The gap is the 12px the menu item leaves before its own right-side content (`marginLeft={3}`).
 * A right icon bleeds 6px into it, which leaves room between a row's right icon and the link,
 * including the link's hover fill.
 */
export function renderWithDetailLinkSpace(menuItemContent: ReactNode) {
  return (
    <Flex gap={3}>
      <Box flexBasis="0%" flexGrow={1} minWidth="0">
        {menuItemContent}
      </Box>
      <Box
        xstyle={styles.detailLinkSpace}
        data-testid="perspective-detail-link-space"
        flexShrink={0}
      />
    </Flex>
  )
}
