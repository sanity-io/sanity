import {HStack} from '@astryxdesign/core/HStack'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useEffect, useState} from 'react'

import {Button} from '../../../../../../../ui-components/button/Button'
import {useTranslation} from '../../../../../../i18n/hooks/useTranslation'
import {useSearchState} from '../../contexts/search/useSearchState'
import {getFilterKey} from '../../utils/filterUtils'
import {AddFilterButton} from './addFilter/AddFilterButton'
import {DocumentTypesButton} from './documentTypes/DocumentTypesButton'
import {FilterButton} from './filter/FilterButton'

const styles = stylex.create({
  filters: {
    flexBasis: '0%',
    flexGrow: 1,
  },
})

/**
 * @internal
 */
export function Filters({showTypeFilter = true}: {showTypeFilter?: boolean}) {
  const {
    dispatch,
    state: {
      filters,
      fullscreen,
      lastAddedFilter,
      terms: {types},
    },
  } = useSearchState()
  const {t} = useTranslation()

  const [isMounted, setIsMounted] = useState(false)

  const handleClear = useCallback(() => {
    if (showTypeFilter) dispatch({type: 'TERMS_TYPES_CLEAR'})
    dispatch({type: 'TERMS_FILTERS_CLEAR'})
  }, [dispatch, showTypeFilter])

  const clearFiltersButtonVisible = filters.length > 0 || (showTypeFilter && types.length > 0)

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
    setIsMounted(true)
  }, [])

  const lastAddedFilterKey = lastAddedFilter && getFilterKey(lastAddedFilter)

  const clearFiltersButton = (
    <Button
      mode="bleed"
      onClick={handleClear}
      size={fullscreen ? 'large' : 'default'}
      text={t('search.action.clear-filters')}
      tone="critical"
    />
  )

  return (
    <>
      <HStack align="start" gap={3} justify="between" padding={2}>
        <HStack gap={2} wrap="wrap" xstyle={styles.filters}>
          {showTypeFilter && <DocumentTypesButton />}
          {filters?.map((filter) => {
            const key = getFilterKey(filter)
            return (
              <FilterButton
                key={key}
                filter={filter}
                initialOpen={isMounted && lastAddedFilterKey === key}
              />
            )
          })}
          {!fullscreen && <AddFilterButton />}
        </HStack>
        {clearFiltersButtonVisible && !fullscreen && clearFiltersButton}
      </HStack>

      {fullscreen && (
        <HStack justify="between" paddingBlockEnd={2} paddingInline={2}>
          <AddFilterButton />
          {clearFiltersButtonVisible && clearFiltersButton}
        </HStack>
      )}
    </>
  )
}
