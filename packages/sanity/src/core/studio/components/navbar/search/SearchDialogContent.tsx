import {type StackablePerspective} from '@sanity/client'
import * as stylex from '@stylexjs/stylex'
import {useState} from 'react'
import FocusLock from 'react-focus-lock'

import {Portal, StudioCard} from '../../../../astryx'
import {supportsTouch} from '../../../../util/supportsTouch'
import {useColorSchemeValue} from '../../../colorScheme'
import {Filters} from './components/filters/Filters'
import {RecentSearches} from './components/recentSearches/RecentSearches'
import {SearchHeader} from './components/SearchHeader'
import {SearchResults} from './components/searchResults/SearchResults'
import {useSearchState} from './contexts/search/useSearchState'
import {hasSearchableTerms} from './utils/hasSearchableTerms'

const styles = stylex.create({
  box: {
    height: '100%',
    left: 0,
    overflow: {
      'default': 'hidden',
      '@supports (overflow: clip)': 'clip',
    },
    pointerEvents: 'none',
    position: 'fixed',
    top: 0,
    width: '100%',
    zIndex: 1,
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflow: {
      'default': 'hidden',
      '@supports (overflow: clip)': 'clip',
    },
    pointerEvents: 'all',
    position: 'relative',
  },
  filters: {
    flex: 'none',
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
      <FocusLock autoFocus={!supportsTouch} returnFocus>
        <div {...stylex.props(styles.box)}>
          <StudioCard scheme={scheme} tone="default" xstyle={styles.card}>
            <SearchHeader onClose={onClose} ref={setInputElement} />
            {filtersVisible && (
              <StudioCard borderTop xstyle={styles.filters}>
                <Filters />
              </StudioCard>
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
          </StudioCard>
        </div>
      </FocusLock>
    </Portal>
  )
}
