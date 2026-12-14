import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {type StackablePerspective} from '@sanity/client'
import * as stylex from '@stylexjs/stylex'
import {type MouseEvent, useCallback, useDeferredValue} from 'react'

import {StudioCard} from '../../../../../../astryx'
import {CommandList} from '../../../../../../components/commandList/CommandList'
import {type CommandListRenderItemCallback} from '../../../../../../components/commandList/types'
import {useTranslation} from '../../../../../../i18n/hooks/useTranslation'
import {type WeightedHit} from '../../../../../../search/common/types'
import {useSearchState} from '../../contexts/search/useSearchState'
import {useRecentSearchesStore} from '../../datastores/recentSearches'
import {NoResults} from '../NoResults'
import {SearchError} from '../SearchError'
import {SortMenu} from '../SortMenu'
import {type ItemSelectHandler, SearchResultItem} from './item/SearchResultItem'

const styles = stylex.create({
  card: {
    flex: 1,
  },
  results: {
    flexBasis: '0%',
    flexGrow: 1,
    opacity: 1,
    overflowX: 'hidden',
    overflowY: 'auto',
    position: 'relative',
    transitionDuration: '300ms',
    transitionProperty: 'opacity',
    width: '100%',
  },
  loadingFirstPage: {
    opacity: 0.5,
  },
})

const VIRTUAL_LIST_SEARCH_RESULT_ITEM_HEIGHT = 57 // px
const VIRTUAL_LIST_OVERSCAN = 4

interface SearchResultsProps {
  disableIntentLink?: boolean
  inputElement: HTMLInputElement | null
  onItemSelect?: ItemSelectHandler
  previewPerspective?: StackablePerspective[]
  /**
   * The variant the result previews are resolved in, as a bare variant id.
   */
  previewVariant?: string
}

export function SearchResults({
  disableIntentLink,
  inputElement,
  onItemSelect,
  previewPerspective,
  previewVariant,
}: SearchResultsProps) {
  const {
    dispatch,
    onClose,
    setSearchCommandList,
    state: {filters, fullscreen, lastActiveIndex, result, terms, cursor},
  } = useSearchState()
  const {t} = useTranslation()
  const recentSearchesStore = useRecentSearchesStore()

  // deferral only pays off because CommandList is memo()'d, so the urgent render skips the heavy row subtree
  const deferredHits = useDeferredValue(result.hits)
  const isPending = deferredHits !== result.hits

  // requiring result.hits too hides the stale list the instant an empty result settles
  const hasSearchResults = deferredHits.length > 0 && result.hits.length > 0
  const hasNoSearchResults = result.hits.length === 0 && result.loaded
  const hasError = result.error

  /**
   * Add current search to recent searches, trigger child item click and close search
   */
  const handleSearchResultClick = useCallback(
    (e: MouseEvent<HTMLElement>) => {
      if (recentSearchesStore) {
        recentSearchesStore.addSearch(terms, filters)
      }
      // We don't want to close the search if they are opening their result in a new tab
      if (!e.metaKey && !e.ctrlKey) {
        onClose?.()
      }
    },
    [filters, onClose, recentSearchesStore, terms],
  )

  const handleEndReached = useCallback(() => {
    dispatch({type: 'PAGE_INCREMENT'})
  }, [dispatch])

  const renderItem = useCallback<CommandListRenderItemCallback<WeightedHit>>(
    (item) => {
      return (
        <SearchResultItem
          disableIntentLink={disableIntentLink}
          documentId={item.hit._id || ''}
          documentType={item.hit._type}
          onClick={handleSearchResultClick}
          onItemSelect={onItemSelect}
          previewPerspective={previewPerspective}
          previewVariant={previewVariant}
          paddingY={1}
        />
      )
    },
    [disableIntentLink, handleSearchResultClick, onItemSelect, previewPerspective, previewVariant],
  )

  return (
    <HStack>
      <StudioCard
        borderTop={fullscreen || !!(hasError || hasSearchResults || hasNoSearchResults)}
        xstyle={styles.card}
      >
        <VStack height="100%">
          {/* Sort menu */}
          {hasSearchResults && <SortMenu />}

          {/* Results */}
          <HStack
            aria-busy={result.loading || isPending}
            xstyle={[styles.results, result.loading && cursor === null && styles.loadingFirstPage]}
          >
            {hasError ? (
              <SearchError />
            ) : (
              <>
                {hasSearchResults && (
                  <CommandList
                    activeItemDataAttr="data-hovered"
                    ariaLabel={t('search.search-results-aria-label')}
                    testId="search-results"
                    fixedHeight
                    initialIndex={lastActiveIndex}
                    inputElement={inputElement}
                    itemHeight={VIRTUAL_LIST_SEARCH_RESULT_ITEM_HEIGHT}
                    items={deferredHits}
                    overscan={VIRTUAL_LIST_OVERSCAN}
                    onEndReached={handleEndReached}
                    paddingX={2}
                    paddingY={1}
                    ref={setSearchCommandList}
                    renderItem={renderItem}
                  />
                )}
                {hasNoSearchResults && <NoResults />}
              </>
            )}
          </HStack>
        </VStack>
      </StudioCard>
    </HStack>
  )
}
