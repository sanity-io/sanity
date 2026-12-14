import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo, useState} from 'react'

import {CommandList} from '../../../../../../../components/commandList/CommandList'
import {
  type CommandListGetItemDisabledCallback,
  type CommandListRenderItemCallback,
} from '../../../../../../../components/commandList/types'
import {mutedStyles} from '../../../../../../../form/inputs/arrays/common/typography'
import {useSchema} from '../../../../../../../hooks/useSchema'
import {useTranslation} from '../../../../../../../i18n/hooks/useTranslation'
import {useSearchState} from '../../../contexts/search/useSearchState'
import {type FilterMenuItem} from '../../../types'
import {getFilterKey} from '../../../utils/filterUtils'
import {FilterPopoverContentHeader} from '../common/FilterPopoverContentHeader'
import {createFilterMenuItems} from './createFilterMenuItems'
import {MenuItemFilter} from './items/MenuItemFilter'
import {MenuItemHeader} from './items/MenuItemHeader'

interface AddFilterPopoverContentProps {
  onClose: () => void
}

const styles = stylex.create({
  noMatches: {
    padding: primitives['--sanity-space-3'],
  },
})

export function AddFilterPopoverContent({onClose}: AddFilterPopoverContentProps) {
  const [inputElement, setInputElement] = useState<HTMLInputElement | null>(null)
  const [titleFilter, setTitleFilter] = useState('')
  const {t} = useTranslation()

  const schema = useSchema()

  const {
    state: {
      documentTypesNarrowed,
      definitions,
      filters,
      terms: {types},
    },
  } = useSearchState()

  const filteredMenuItems = useMemo(
    () =>
      createFilterMenuItems({
        documentTypesNarrowed,
        fieldDefinitions: definitions.fields,
        filterDefinitions: definitions.filters,
        schema,
        titleFilter,
        types,
        t,
      }),
    [documentTypesNarrowed, definitions.fields, definitions.filters, schema, titleFilter, types, t],
  )

  const renderItem = useCallback<CommandListRenderItemCallback<FilterMenuItem>>(
    (item) => {
      if (item.type === 'filter') {
        return <MenuItemFilter item={item} onClose={onClose} paddingBottom={1} />
      }
      if (item.type === 'header') {
        return <MenuItemHeader item={item} />
      }
      return null
    },
    [onClose],
  )

  const getItemDisabled = useCallback<CommandListGetItemDisabledCallback>(
    (index) => {
      const filterItem = filteredMenuItems[index]
      return (
        filterItem.type !== 'filter' ||
        !!filters.find((f) => getFilterKey(f) === getFilterKey(filterItem.filter))
      )
    },
    [filteredMenuItems, filters],
  )

  const getItemKey = useCallback(
    (index: number) => {
      const menuItem = filteredMenuItems[index]
      switch (menuItem.type) {
        case 'filter':
          return [
            ...(menuItem.group ? [menuItem.group] : []), //
            getFilterKey(menuItem.filter),
          ].join('-')
        case 'header':
          return `${menuItem.type}-${menuItem.title}`
        default:
          return index
      }
    },
    [filteredMenuItems],
  )

  return (
    <VStack width={300}>
      {/* Filter header */}
      <FilterPopoverContentHeader
        ariaInputLabel={t('search.filter-by-title-aria-label')}
        onChange={setTitleFilter}
        ref={setInputElement}
        typeFilter={titleFilter}
      />

      <HStack>
        {filteredMenuItems.length > 0 && (
          <CommandList
            activeItemDataAttr="data-hovered"
            ariaLabel={t('search.filters-aria-label', {count: filteredMenuItems.length})}
            autoFocus="input"
            getItemDisabled={getItemDisabled}
            getItemKey={getItemKey}
            inputElement={inputElement}
            itemHeight={45}
            items={filteredMenuItems}
            overscan={20}
            padding={1}
            paddingBottom={0}
            renderItem={renderItem}
          />
        )}

        {/* No results */}
        {filteredMenuItems.length == 0 && (
          <div {...stylex.props(styles.noMatches)}>
            <Text as="div" hasCapsize maxLines={1} type="supporting" xstyle={mutedStyles.text}>
              {t('search.filter-no-matches-found', {filter: titleFilter})}
            </Text>
          </div>
        )}
      </HStack>
    </VStack>
  )
}
