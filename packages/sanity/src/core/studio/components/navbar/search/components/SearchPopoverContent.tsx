import {type StackablePerspective} from '@sanity/client'
import {Box, Flex} from '@sanity/ui'
import {motion, type Transition, type Variants} from 'motion/react'
import {type CSSProperties, type RefObject, useState} from 'react'
import FocusLock from 'react-focus-lock'

import {Portal} from '../../../../../../ui-components/portal/Portal'
import {supportsTouch} from '../../../../../util/supportsTouch'
import {
  POPOVER_INPUT_PADDING,
  POPOVER_MAX_HEIGHT,
  POPOVER_MAX_WIDTH,
  POPOVER_RADIUS,
} from '../constants'
import {useSearchState} from '../contexts/search/useSearchState'
import {hasSearchableTerms} from '../utils/hasSearchableTerms'
import {Filters} from './filters/Filters'
import {RecentSearches} from './recentSearches/RecentSearches'
import {SearchHeader} from './SearchHeader'
import {overlay, searchMotionFrame} from './SearchPopoverContent.css'
import {type ItemSelectHandler} from './searchResults/item/SearchResultItem'
import {SearchResults} from './searchResults/SearchResults'

interface SearchPopoverContentProps {
  disableFocusLock?: boolean
  disableIntentLink?: boolean
  onClose: () => void
  onItemSelect?: ItemSelectHandler
  popoverRef: RefObject<HTMLDivElement | null>
  previewPerspective?: StackablePerspective[]
  previewVariant?: string
  zIndex: number
}

const ANIMATION_TRANSITION: Transition = {
  duration: 0.4,
  type: 'spring',
}

const CARD_VARIANTS: Variants = {
  open: {opacity: 1, scale: 1, x: '-50%'},
  closed: {opacity: 0, scale: 0.99, x: '-50%'},
}

const OVERLAY_VARIANTS: Variants = {
  open: {opacity: 1},
  closed: {opacity: 0},
}

const Y_POSITION = 12 // vh

const FRAME_STYLE = {
  '--search-popover-max-height': `min(calc(100vh - ${Y_POSITION}vh - ${POPOVER_INPUT_PADDING}px), ${POPOVER_MAX_HEIGHT}px)`,
  '--search-popover-top': `${Y_POSITION}vh`,
  '--search-popover-width': `min(calc(100vw - ${POPOVER_INPUT_PADDING * 2}px), ${POPOVER_MAX_WIDTH}px)`,
} as CSSProperties

/**
 * The open search popover: the search field, the filters and the results or recent searches.
 * Loaded once the popover first opens.
 */
export default function SearchPopoverContent({
  disableFocusLock,
  disableIntentLink,
  onClose,
  onItemSelect,
  popoverRef,
  previewPerspective,
  previewVariant,
  zIndex,
}: SearchPopoverContentProps) {
  const [inputElement, setInputElement] = useState<HTMLInputElement | null>(null)

  const {
    state: {filtersVisible, terms},
  } = useSearchState()

  const hasValidTerms = hasSearchableTerms({terms})

  return (
    <Portal>
      <FocusLock autoFocus={!supportsTouch} disabled={disableFocusLock} returnFocus>
        <motion.div
          animate="open"
          className={overlay}
          exit="closed"
          initial="closed"
          style={{zIndex}}
          transition={ANIMATION_TRANSITION}
          variants={OVERLAY_VARIANTS}
        />

        <motion.div
          animate="open"
          className={searchMotionFrame}
          exit="closed"
          initial="closed"
          ref={popoverRef}
          style={{...FRAME_STYLE, zIndex}}
          transition={ANIMATION_TRANSITION}
          variants={CARD_VARIANTS}
        >
          <Flex
            flexDirection="column"
            flexGrow={1}
            minHeight="0"
            overflow="hidden"
            radius={POPOVER_RADIUS}
            shadow={2}
            tone="default"
          >
            <SearchHeader onClose={onClose} ref={setInputElement} />
            {filtersVisible && (
              <Box borderTop flexShrink={0}>
                <Filters />
              </Box>
            )}
            {hasValidTerms ? (
              <SearchResults
                inputElement={inputElement}
                onItemSelect={onItemSelect}
                disableIntentLink={disableIntentLink}
                previewPerspective={previewPerspective}
                previewVariant={previewVariant}
              />
            ) : (
              <RecentSearches inputElement={inputElement} />
            )}
          </Flex>
        </motion.div>
      </FocusLock>
    </Portal>
  )
}
