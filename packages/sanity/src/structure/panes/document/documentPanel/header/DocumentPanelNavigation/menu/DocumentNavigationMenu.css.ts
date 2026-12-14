import {css} from '#styled-system/css'

/**
 * Caps the menu to the popover height and scrolls the list section: the menu is a flex column that
 * stops at the popover's height, so only the list in it scrolls, not the whole popover.
 *
 * Three classes beat the layout classes the `Menu` wrapper's `Flex` sets, and `min-width` too.
 *
 * `--perspective-menu-viewport-inset` is the space kept on each side, as in the navbar perspective
 * menus. Both widths subtract it twice so the menu fits a phone.
 *
 * The minimum is the maximum, 360px, so the Variants, Releases and Scheduled drafts pill menus all
 * open at one width, whatever their rows hold. Rows that are too long still end in an ellipsis.
 */
export const documentNavigationMenu = css({
  '&&&': {
    '--perspective-menu-viewport-inset': '12px',
    'minWidth': 'min(360px, calc(100vw - (var(--perspective-menu-viewport-inset) * 2)))',
    'maxWidth': 'min(360px, calc(100vw - (var(--perspective-menu-viewport-inset) * 2)))',
    'display': 'flex',
    'flexDirection': 'column',
    'flex': 1,
    'minHeight': 0,
    'maxHeight': '100%',
    'overflow': 'hidden',
  },
})

/**
 * A section's label starts where its rows' text does, past the icon slot every row of these menus
 * reserves: 33px from the row's edge (the menu item's padding, icon slot and gap), so 41px from the
 * menu's. The browser test checks that the label and the row text line up.
 */
export const menuSectionLabel = css({
  '&&': {
    paddingLeft: '33px',
  },
})
