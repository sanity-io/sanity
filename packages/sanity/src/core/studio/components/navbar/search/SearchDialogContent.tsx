import {type StackablePerspective} from '@sanity/client'
import * as stylex from '@stylexjs/stylex'
import {useState} from 'react'
import FocusLock from 'react-focus-lock'

import {Box, Card, Portal} from '../../../../../kit'
import {supportsTouch} from '../../../../util/supportsTouch'
import {useColorSchemeValue} from '../../../colorScheme'
import {PortalRoot} from './components/common/PortalRoot'
import {Filters} from './components/filters/Filters'
import {RecentSearches} from './components/recentSearches/RecentSearches'
import {SearchHeader} from './components/SearchHeader'
import {SearchResults} from './components/searchResults/SearchResults'
import {useSearchState} from './contexts/search/useSearchState'
import {hasSearchableTerms} from './utils/hasSearchableTerms'

const styles = stylex.create({
  innerCard: {
    flexDirection: 'column',
    overflow: 'clip',
    pointerEvents: 'all',
    position: 'relative',
  },
  searchDialogBox: {
    height: '100%',
    left: 0,
    overflow: 'clip',
    pointerEvents: 'none',
    position: 'fixed',
    top: 0,
    width: '100%',
    zIndex: 1,
  },
})

interface SearchDialogContentProps {
  onClose: () => void
  previewPerspective?: StackablePerspective[]
  previewVariant?: string
}

/**
 * The open fullscreen search: the search field, the filters and the results or recent searches.
 * Loaded once the dialog first opens.
 */
export default function SearchDialogContent({
  onClose,
  previewPerspective,
  previewVariant,
}: SearchDialogContentProps) {
  const [inputElement, setInputElement] = useState<HTMLInputElement | null>(null)
  const scheme = useColorSchemeValue()

  const {
    state: {filtersVisible, terms},
  } = useSearchState()

  const hasValidTerms = hasSearchableTerms({terms})

  return (
    <Portal>
      <PortalRoot>
        <FocusLock autoFocus={!supportsTouch} returnFocus>
          <Box xstyle={styles.searchDialogBox}>
            <Card
              display="flex"
              height="fill"
              scheme={scheme}
              tone="default"
              xstyle={styles.innerCard}
            >
              <SearchHeader onClose={onClose} ref={setInputElement} />
              {filtersVisible && (
                <Card borderTop flex="none">
                  <Filters />
                </Card>
              )}
              {hasValidTerms ? (
                <SearchResults
                  inputElement={inputElement}
                  previewPerspective={previewPerspective}
                  previewVariant={previewVariant}
                />
              ) : (
                <RecentSearches inputElement={inputElement} />
              )}
            </Card>
          </Box>
        </FocusLock>
      </PortalRoot>
    </Portal>
  )
}
