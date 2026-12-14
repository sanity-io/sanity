import {type StackablePerspective} from '@sanity/client'
import * as stylex from '@stylexjs/stylex'
import {motion, type Transition, type Variants} from 'motion/react'
import {type RefObject, useState} from 'react'
import FocusLock from 'react-focus-lock'

import {Card, Portal} from '../../../../../../kit'
import {supportsTouch} from '../../../../../util/supportsTouch'
import {POPOVER_RADIUS} from '../constants'
import {useSearchState} from '../contexts/search/useSearchState'
import {hasSearchableTerms} from '../utils/hasSearchableTerms'
import {PortalRoot} from './common/PortalRoot'
import {Filters} from './filters/Filters'
import {RecentSearches} from './recentSearches/RecentSearches'
import {SearchHeader} from './SearchHeader'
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

const MotionCard = motion.create(Card)

// The values mirror `POPOVER_INPUT_PADDING` (16px), `POPOVER_MAX_HEIGHT` (735px) and
// `POPOVER_MAX_WIDTH` (800px) in `constants.ts`, and a `top` of 12vh, because `stylex.create()`
// only takes static values.
const styles = stylex.create({
  overlay: {
    backgroundColor: 'var(--card-backdrop-color)',
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    left: '50%',
    maxHeight: 'min(calc(100vh - 12vh - 16px), 735px)',
    position: 'absolute',
    top: '12vh',
    width: 'min(calc(100vw - 32px), 800px)',
  },
})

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
      <PortalRoot>
        <FocusLock autoFocus={!supportsTouch} disabled={disableFocusLock} returnFocus>
          <MotionCard
            animate="open"
            exit="closed"
            initial="closed"
            style={{zIndex}}
            transition={ANIMATION_TRANSITION}
            variants={OVERLAY_VARIANTS}
            xstyle={styles.overlay}
          />

          <MotionCard
            animate="open"
            exit="closed"
            initial="closed"
            overflow="hidden"
            radius={POPOVER_RADIUS}
            ref={popoverRef}
            shadow={2}
            style={{zIndex}}
            transition={ANIMATION_TRANSITION}
            variants={CARD_VARIANTS}
            xstyle={styles.card}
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
                onItemSelect={onItemSelect}
                disableIntentLink={disableIntentLink}
                previewPerspective={previewPerspective}
                previewVariant={previewVariant}
              />
            ) : (
              <RecentSearches inputElement={inputElement} />
            )}
          </MotionCard>
        </FocusLock>
      </PortalRoot>
    </Portal>
  )
}
