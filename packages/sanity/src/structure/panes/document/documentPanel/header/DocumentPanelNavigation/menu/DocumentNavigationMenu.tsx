import {Text, TextInput} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'
import {type ChangeEvent, type ReactElement, type ReactNode, useCallback, useId} from 'react'
import {useTranslation} from 'sanity/i18n'
import {Box, Flex, Eyebrow} from 'ui5'

import {specificity} from '../../../../../../../kit/specificity.stylex'
import {Menu} from '../../../../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../../../../ui-components/menuButton/MenuButton'
import {menuOverflowScroller} from '../../../../../../../ui-components/menuButton/menuOverflow.css'
import {useFocusSearchOnOpen} from '../../../../../../../ui-components/menuButton/useFocusSearchOnOpen'
import {useMenuOverflow} from '../../../../../../../ui-components/menuButton/useMenuOverflow'

const styles = stylex.create({
  /**
   * Caps the menu to the popover height. The list section scrolls on its own, and the menu
   * scrolls when the popover is too short for both, with `stickyFilter` keeping the filter in
   * view (the menu's inner `Stack` is not reachable to turn it into a flex column). The values
   * win over `Box`'s `min-width`.
   *
   * `--perspective-menu-viewport-inset` is the space kept on each side, as in the navbar
   * perspective menus. Both widths subtract it twice so the menu fits a phone.
   *
   * The minimum is the maximum, 360px, so the Variants, Releases and Scheduled drafts pill menus
   * all open at one width, whatever their rows hold. Rows that are too long still end in an
   * ellipsis.
   */
  documentNavigationMenu: {
    '--perspective-menu-viewport-inset': '12px',
    'minWidth': {
      default: null,
      [specificity.outrank]:
        'min(360px, calc(100vw - (var(--perspective-menu-viewport-inset) * 2)))',
    },
    'maxWidth': {
      default: null,
      [specificity.outrank]:
        'min(360px, calc(100vw - (var(--perspective-menu-viewport-inset) * 2)))',
    },
    'flexGrow': {default: null, [specificity.outrank]: 1},
    'flexShrink': {default: null, [specificity.outrank]: 1},
    'flexBasis': {default: null, [specificity.outrank]: '0%'},
    'minHeight': {default: null, [specificity.outrank]: 0},
    'maxHeight': {default: null, [specificity.outrank]: '100%'},
  },
  /** Keeps the filter field in view while the menu scrolls. */
  stickyFilter: {
    position: 'sticky',
    top: 0,
    zIndex: 1,
    backgroundColor: 'var(--card-bg-color)',
  },
  /**
   * A section's label starts where its rows' text does, past the icon slot every row of these
   * menus reserves: 33px from the row's edge (the menu item's padding, icon slot and gap), so 41px
   * from the menu's. The browser test checks that the label and the row text line up.
   */
  menuSectionLabel: {
    paddingLeft: {default: null, [specificity.outrank]: 33},
  },
})

/** @internal */
export interface DocumentNavigationMenuSection {
  /** Test id suffix: the section renders as `<testId>-section-<key>`. */
  key: string
  label: string
  items: ReactNode[]
}

/** @internal */
export interface DocumentNavigationMenuProps {
  /** Test id of the menu; sections and the empty filter result derive from it. */
  testId: string
  /** The trigger, usually a `DropdownButton`. */
  button: ReactElement
  filterPlaceholder: string
  filterQuery: string
  /** Called with every edit of the filter, and with `''` when the menu closes. */
  onFilterChange: (query: string) => void
  /** Items above the sections, outside any of them. */
  leadingItems?: ReactNode
  sections: DocumentNavigationMenuSection[]
}

function MenuSection(props: {children?: ReactNode; label: string; testId: string}) {
  const {children, label, testId} = props
  return (
    <Flex borderTop data-testid={testId} flexDirection="column" gap={1} paddingTop={1}>
      <Flex
        alignItems="center"
        className={stylex.props(styles.menuSectionLabel).className}
        gap={2}
        paddingBottom={2}
        paddingRight={3}
        paddingTop={3}
      >
        <Eyebrow muted size={1} as="div" trim>
          {label}
        </Eyebrow>
      </Flex>
      {children}
    </Flex>
  )
}

/**
 * The menu of the document panel navigation pickers: a filter, optional leading items and
 * sections of items with a header each. Filtering is the caller's: it passes the items that match
 * `filterQuery`. A section with no items is hidden, and when nothing is left the menu says so.
 *
 * @internal
 */
export function DocumentNavigationMenu(props: DocumentNavigationMenuProps) {
  const {button, filterPlaceholder, filterQuery, leadingItems, onFilterChange, sections, testId} =
    props
  const {t} = useTranslation()
  const menuId = useId()
  const focusSearchField = useFocusSearchOnOpen()
  const {scrollerRef, onOpen: scrollListToSelection} = useMenuOverflow()

  const visibleSections = sections.filter((section) => section.items.length > 0)
  const hasMatches = Boolean(leadingItems) || visibleSections.length > 0

  const handleFilterChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => onFilterChange(event.currentTarget.value),
    [onFilterChange],
  )
  const handleClose = useCallback(() => onFilterChange(''), [onFilterChange])

  return (
    <MenuButton
      button={button}
      id={menuId}
      onClose={handleClose}
      onOpen={scrollListToSelection}
      menu={
        <Menu
          className={stylex.props(styles.documentNavigationMenu).className}
          data-testid={testId}
          padding={1}
        >
          <Box className={stylex.props(styles.stickyFilter).className} flexShrink={0} padding={1}>
            <TextInput
              aria-label={filterPlaceholder}
              fontSize={1}
              onChange={handleFilterChange}
              placeholder={filterPlaceholder}
              radius={2}
              ref={focusSearchField}
              value={filterQuery}
            />
          </Box>
          {hasMatches ? (
            <Flex
              className={menuOverflowScroller}
              flexDirection="column"
              flexGrow={1}
              flexShrink={1}
              minHeight="0"
              overflowY="auto"
              ref={scrollerRef}
            >
              {/* Menu items are flex children with min-height: 0, so they collapse when they sit
              directly in this scroller. Keep them in a column that sizes to its content. The 4px
              top, with the search field's 4px, puts the first row 8px below the field. The 4px
              bottom, with the menu's own 4px, puts the last row 8px above the menu's edge. */}
              <Flex flexDirection="column" flexShrink={0} gap={1} paddingX={1} paddingY={1}>
                {leadingItems}
                {visibleSections.map((section) => (
                  <MenuSection
                    key={section.key}
                    label={section.label}
                    testId={`${testId}-section-${section.key}`}
                  >
                    {section.items}
                  </MenuSection>
                ))}
              </Flex>
            </Flex>
          ) : (
            // The two boxes of the navbar menus' `FilterNoMatches`, with paddings that account for
            // this menu's tighter search field: 8px below the field, as the first row is
            <Box paddingBottom={2} paddingTop={1} paddingX={2}>
              <Box data-testid={`${testId}-no-matches`} padding={2}>
                <Text muted size={1}>
                  {t('navbar.filter.no-matches', {filter: filterQuery.trim()})}
                </Text>
              </Box>
            </Box>
          )}
        </Menu>
      }
      popover={{
        constrainSize: true,
        fallbackPlacements: ['bottom-end'],
        overflow: 'hidden',
        placement: 'bottom-start',
        portal: true,
        tone: 'default',
        zOffset: 3000,
      }}
    />
  )
}
