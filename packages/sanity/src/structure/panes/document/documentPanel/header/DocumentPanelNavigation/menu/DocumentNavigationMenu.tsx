import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {TextInput} from '@astryxdesign/core/TextInput'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ReactElement, type ReactNode, useCallback, useId} from 'react'
import {useTranslation} from 'sanity/i18n'

import {Menu} from '../../../../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../../../../ui-components/menuButton/MenuButton'
import {menuOverflowScroller} from '../../../../../../../ui-components/menuButton/menuOverflow'
import {useFocusSearchOnOpen} from '../../../../../../../ui-components/menuButton/useFocusSearchOnOpen'
import {useMenuOverflow} from '../../../../../../../ui-components/menuButton/useMenuOverflow'
import {textStyles} from '../../../../textStyles'

/**
 * `--perspective-menu-viewport-inset` is the space kept on each side, as in the navbar perspective
 * menus. Both widths subtract it twice so the menu fits a phone.
 *
 * The minimum is the maximum, 360px, so the Variants, Releases and Scheduled drafts pill menus all
 * open at one width, whatever their rows hold. Rows that are too long still end in an ellipsis.
 */
const MENU_WIDTH = 'min(360px, calc(100vw - (var(--perspective-menu-viewport-inset, 12px) * 2)))'

const styles = stylex.create({
  // Caps the menu to the popover height and scrolls the list section, which is why the menu and
  // its content are flex columns that may shrink below their content.
  menu: {
    '--perspective-menu-viewport-inset': '12px',
    'display': 'flex',
    'flex': 1,
    'flexDirection': 'column',
    'maxHeight': '100%',
    'maxWidth': MENU_WIDTH,
    'minHeight': 0,
    'minWidth': MENU_WIDTH,
    'overflow': 'hidden',
  },
  content: {
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
  },
  search: {
    flexShrink: 0,
  },
  scroller: {
    flexBasis: 'auto',
    flexGrow: 1,
    flexShrink: 1,
    minHeight: 0,
    overflowY: 'auto',
  },
  list: {
    flexShrink: 0,
  },
  section: {
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: 'var(--card-border-color)',
  },
  // A section's label starts where its rows' text does, past the icon slot every row of these menus
  // reserves: 45px from the row's edge (the menu item's padding, icon slot and gap), so 53px from
  // the menu's. The browser test checks that the label and the row text line up.
  sectionLabel: {
    paddingLeft: 45,
  },
  noMatches: {
    padding: primitives['--sanity-space-2'],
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
    <VStack data-testid={testId} gap={1} paddingBlockStart={1} xstyle={styles.section}>
      <HStack
        align="center"
        gap={2}
        paddingBlockEnd={2}
        paddingBlockStart={3}
        paddingInlineEnd={3}
        xstyle={styles.sectionLabel}
      >
        <Text
          type="label"
          color="inherit"
          as="div"
          hasCapsize
          xstyle={[textStyles.muted, textStyles.eyebrow]}
        >
          {label}
        </Text>
      </HStack>
      {children}
    </VStack>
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

  const handleClose = useCallback(() => onFilterChange(''), [onFilterChange])

  return (
    <MenuButton
      button={button}
      id={menuId}
      onClose={handleClose}
      onOpen={scrollListToSelection}
      menu={
        <Menu className={stylex.props(styles.menu).className} data-testid={testId} padding={1}>
          <VStack xstyle={styles.content}>
            <VStack padding={1} xstyle={styles.search}>
              <TextInput
                label={filterPlaceholder}
                isLabelHidden
                size="sm"
                onChange={onFilterChange}
                placeholder={filterPlaceholder}
                ref={focusSearchField}
                value={filterQuery}
              />
            </VStack>
            {hasMatches ? (
              <VStack ref={scrollerRef} xstyle={[menuOverflowScroller, styles.scroller]}>
                {/* Menu items are flex children with min-height: 0, so they collapse when they sit
              directly in this scroller. Keep them in a column that sizes to its content. The 4px
              top, with the search field's 4px, puts the first row 8px below the field. The 4px
              bottom, with the menu's own 4px, puts the last row 8px above the menu's edge. */}
                <VStack gap={1} paddingBlock={1} paddingInline={1} xstyle={styles.list}>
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
                </VStack>
              </VStack>
            ) : (
              // The two boxes of the navbar menus' `FilterNoMatches`, with paddings that account for
              // this menu's tighter search field: 8px below the field, as the first row is
              <VStack paddingBlockEnd={2} paddingBlockStart={1} paddingInline={2}>
                <div data-testid={`${testId}-no-matches`} {...stylex.props(styles.noMatches)}>
                  <Text type="supporting" color="inherit" xstyle={textStyles.muted}>
                    {t('navbar.filter.no-matches', {filter: filterQuery.trim()})}
                  </Text>
                </div>
              </VStack>
            )}
          </VStack>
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
