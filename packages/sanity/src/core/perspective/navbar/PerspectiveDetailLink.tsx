import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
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

import {spacePx} from '../../../ui-components/_shared/space'
import {Button} from '../../../ui-components/button/Button'

/**
 * The link shows on the active row only: the row whose menu item is selected (the selected
 * perspective), under the pointer or with keyboard focus, or whose link is hovered (hovering the
 * link ends the item's own hover, since the link lies outside it) or has keyboard focus. Devices
 * without hover always show it: an invisible link would still take taps.
 *
 * Rows that hold a detail link carry `data-detail-link-row` and the default StyleX marker.
 */
const ACTIVE_ROW = ':has([data-ui="MenuItem"]:is([data-selected], :hover, :focus))'
const SELECTED_ROW = ':has([data-ui="MenuItem"][data-selected])'

const styles = stylex.create({
  // Lays the link over the end of its row's menu item, which reserves that space with
  // `renderWithDetailLinkSpace`. The caller's padding mirrors the menu item's own, so the link
  // covers the reserved space. Only the link takes the pointer, so the container's padding still
  // belongs to the menu item.
  container: {
    alignItems: 'center',
    bottom: 0,
    display: 'flex',
    opacity: {
      'default': 0,
      [stylex.when.ancestor(ACTIVE_ROW)]: 1,
      ':has(:hover)': 1,
      ':has(:focus-visible)': 1,
      '@media (hover: none)': 1,
    },
    pointerEvents: 'none',
    position: 'absolute',
    right: 0,
    top: 0,
  },
  padding: (padding: string, paddingRight: string | undefined) => ({
    padding,
    paddingRight: paddingRight ?? padding,
  }),
  // The link draws its own box from its text colour: a 1px border and a faint fill, so it reads as
  // a separate button on the row rather than part of the row's own click target. Both mix
  // `currentColor`, so the box follows the arrow onto every row state in light and dark mode. While
  // the row's item is selected, the arrow takes the item's text colour: the link sits beside the
  // item, not in it, so it does not inherit it.
  link: {
    backgroundColor: 'color-mix(in srgb, currentColor 8%, transparent)',
    borderColor: 'color-mix(in srgb, currentColor 30%, transparent)',
    borderStyle: 'solid',
    borderWidth: 1,
    color: {
      default: null,
      [stylex.when.ancestor(SELECTED_ROW)]:
        semantic['--sanity-color-selectable-default-selected-fg'],
    },
    height: 25,
    padding: 0,
    pointerEvents: 'auto',
    width: 25,
  },
  // Reserves the link's width only; the container places the link vertically. 25px is the link's
  // box; `PerspectiveDetailLink.browser.test.tsx` checks the two stay equal.
  space: {
    flex: 'none',
    height: 0,
    width: 25,
  },
  itemContent: {
    display: 'flex',
    gap: spacePx(3),
  },
  itemText: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
})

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
  const linkRef = useRef<HTMLButtonElement>(null)
  const [linkHovered, setLinkHovered] = useState(false)

  const handleMenuItemKeyDown = useCallback((event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowRight' || !linkRef.current) return
    event.preventDefault()
    linkRef.current.focus()
  }, [])

  const handleLinkKeyDown = useCallback((event: KeyboardEvent<HTMLButtonElement>) => {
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
    'onKeyDown': (event: KeyboardEvent<HTMLButtonElement>) => void
    'onMouseEnter': () => void
    'onMouseLeave': () => void
    'onNavigate'?: () => void
    /** Positions the link's box within the row, as the padding does. */
    'style'?: CSSProperties
    /** `@sanity/ui` 4 spacing index of the padding around the link. */
    'padding'?: number
    /** `@sanity/ui` 4 spacing index of the padding at the row's end. */
    'paddingRight'?: number
  } & RefAttributes<HTMLButtonElement>,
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
    padding = 0,
    paddingRight,
    ref,
    style,
  } = props
  const {href, onClick} = useIntentLink({intent, params, onClick: onNavigate})

  return (
    // Centred on the row, like the menu item's own right icon
    <div
      {...stylex.props(
        styles.container,
        styles.padding(
          spacePx(padding),
          paddingRight === undefined ? undefined : spacePx(paddingRight),
        ),
      )}
      style={style}
    >
      <Button
        aria-label={ariaLabel}
        as="a"
        className={stylex.props(styles.link).className}
        data-testid={testId}
        href={href}
        icon={ArrowTopRightIcon}
        mode="ghost"
        onClick={onClick}
        onKeyDown={onKeyDown}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        ref={ref}
        // The link sits in a `role="menu"`, whose children must be menu items; the menu's own
        // arrow-key handling still skips it, since it is not one of the menu's registered items
        role="menuitem"
        // Menu items leave the tab order to the menu; the right arrow key reaches the link
        tabIndex={-1}
        tooltipProps={{content: tooltip, placement: 'bottom', portal: true}}
      />
    </div>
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
    <div {...stylex.props(styles.itemContent)}>
      <div {...stylex.props(styles.itemText)}>{menuItemContent}</div>
      <div data-testid="perspective-detail-link-space" {...stylex.props(styles.space)} />
    </div>
  )
}
