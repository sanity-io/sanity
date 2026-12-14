import {DropdownMenuDivider} from '@astryxdesign/core/DropdownMenu'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {SortIcon} from '@sanity/icons/Sort'
import * as stylex from '@stylexjs/stylex'
import {memo, useId} from 'react'
import {useTranslation} from 'sanity/i18n'

import {useGetI18nText} from '../../../core/i18n/hooks/useGetI18nText'
import {Button} from '../../../ui-components/button/Button'
import {Menu} from '../../../ui-components/menu/Menu'
import {MenuButton} from '../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../ui-components/menuItem/MenuItem'
import {structureLocaleNamespace} from '../../i18n'
import {type PaneMenuItem} from '../../types'

const styles = stylex.create({
  label: {
    paddingInline: primitives['--sanity-space-2'],
    paddingBottom: primitives['--sanity-space-1'],
  },
  menuWrapper: {
    paddingBottom: primitives['--sanity-space-1'],
  },
})

/**
 * Identifier for the (virtual) "relevance" ordering. Relevance isn't one of the
 * pane's configured orderings — it's the score-based ranking applied while a
 * search term is present, so it gets its own reserved id.
 *
 * @internal
 */
export const RELEVANCE_ORDERING_ID = 'relevance'

/**
 * Stable id for a sort-order menu item, derived from its sort spec so it
 * survives re-renders without relying on the optional `id` field.
 *
 * @internal
 */
export function getSearchOrderingId(menuItem: PaneMenuItem): string {
  return menuItem.id ?? JSON.stringify(menuItem.params?.by ?? [])
}

/**
 * Whether a pane menu item represents a sort ordering.
 *
 * @internal
 */
export function isSortOrderingMenuItem(menuItem: PaneMenuItem): boolean {
  return menuItem.action === 'setSortOrder' && Array.isArray(menuItem.params?.by)
}

interface OrderingMenuItemProps {
  menuItem: PaneMenuItem
  selected: boolean
  onSelect: (id: string) => void
}

/**
 * A single ordering option. Rendered as its own component so it can resolve its
 * localized title via `useGetI18nText` (each item may carry its own i18n
 * record).
 */
function OrderingMenuItem({menuItem, selected, onSelect}: OrderingMenuItemProps) {
  const getI18nText = useGetI18nText(menuItem)
  const {title} = getI18nText(menuItem)

  return (
    <MenuItem
      onClick={() => onSelect(getSearchOrderingId(menuItem))}
      pressed={selected}
      text={title}
    />
  )
}

interface DocumentListPaneSearchOrderingProps {
  orderings: PaneMenuItem[]
  value: string
  onChange: (id: string) => void
}

/**
 * Sort-order control shown beneath the document list search input while a
 * search term is present. Defaults to relevance ranking, and lets the editor
 * temporarily apply one of the list's configured orderings instead.
 */
export const DocumentListPaneSearchOrdering = memo(function DocumentListPaneSearchOrdering(
  props: DocumentListPaneSearchOrderingProps,
) {
  const {orderings, value, onChange} = props
  const {t} = useTranslation(structureLocaleNamespace)
  const menuButtonId = useId()

  const relevanceTitle = t('panes.document-list-pane.search-ordering.relevance')

  const selectedOrdering =
    value === RELEVANCE_ORDERING_ID
      ? undefined
      : orderings.find((ordering) => getSearchOrderingId(ordering) === value)

  // Resolve the active ordering's localized title for the button label. The
  // relevance case uses its own complete string rather than interpolating a
  // case-transformed title, which is unreliable across locales.
  const getI18nText = useGetI18nText(selectedOrdering)
  const buttonText = selectedOrdering
    ? t('panes.document-list-pane.search-ordering.label', {
        order: getI18nText(selectedOrdering).title,
      })
    : t('panes.document-list-pane.search-ordering.summary-relevance')

  // With no configured orderings there's nothing to choose between, so render a
  // plain, non-interactive label instead of an empty menu.
  if (orderings.length === 0) {
    return (
      <div {...stylex.props(styles.label)}>
        <Text
          as="div"
          color="secondary"
          data-testid="document-list-search-ordering"
          hasCapsize
          type="supporting"
        >
          {buttonText}
        </Text>
      </div>
    )
  }

  return (
    <div {...stylex.props(styles.menuWrapper)}>
      <MenuButton
        button={
          <Button
            data-testid="document-list-search-ordering"
            icon={SortIcon}
            mode="bleed"
            text={buttonText}
            tone="default"
            aria-label={t('panes.document-list-pane.search-ordering.aria-label')}
          />
        }
        id={menuButtonId}
        menu={
          <Menu>
            <MenuItem
              onClick={() => onChange(RELEVANCE_ORDERING_ID)}
              pressed={value === RELEVANCE_ORDERING_ID}
              text={relevanceTitle}
            />
            <DropdownMenuDivider />
            {orderings.map((ordering) => {
              const id = getSearchOrderingId(ordering)
              return (
                <OrderingMenuItem
                  key={id}
                  menuItem={ordering}
                  onSelect={onChange}
                  selected={value === id}
                />
              )
            })}
          </Menu>
        }
        popover={{placement: 'bottom-start', portal: true, radius: 2}}
      />
    </div>
  )
})
