import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type ReferenceValue, type SchemaType} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useEffect, useId, useMemo, useState, type Ref, type RefAttributes} from 'react'

import {Popover} from '../../../../../../../../../../ui-components/popover/Popover'
import {useElementSize} from '../../../../../../../../../astryx'
import {mutedStyles} from '../../../../../../../../../form/inputs/arrays/common/typography'
import {
  ReferenceCombobox,
  type ReferenceComboboxPopoverProps,
} from '../../../../../../../../../form/inputs/ReferenceInput/ReferenceCombobox'
import {useSchema} from '../../../../../../../../../hooks/useSchema'
import {useTranslation} from '../../../../../../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../../../../../../i18n/Translate'
import {type SearchHit} from '../../../../../../../../../search/common/types'
import {getPublishedId} from '../../../../../../../../../util/draftUtils'
import {POPOVER_RADIUS} from '../../../../../constants'
import {useSearch} from '../../../../../hooks/useSearch'
import {getDocumentTypesTruncated} from '../../../../../utils/documentTypesTruncated'
import {SearchResultItem} from '../../../../searchResults/item/SearchResultItem'

type AutocompleteSearchHit = {value: string} & SearchHit

const styles = stylex.create({
  noResults: {
    padding: primitives['--sanity-space-4'],
  },
  fill: {
    height: '100%',
  },
})

interface ReferenceAutocompleteProps {
  onSelect?: (reference: ReferenceValue | null) => void
  types?: SchemaType[]
  value?: ReferenceValue | null
}

const POPOVER_MARGIN = 16 // px

/**
 * The room between an element and the bottom of the viewport. A popover that grows beyond it
 * would be flipped over the element, so the results scroll inside the room there is.
 */
function useSpaceBelow(element: HTMLElement | null): number | undefined {
  const [space, setSpace] = useState<number>()

  useEffect(() => {
    if (!element) return undefined
    const measure = () => setSpace(window.innerHeight - element.getBoundingClientRect().bottom)
    measure()
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
    }
  }, [element])

  return element ? space : undefined
}

const NO_FILTER = () => true

export function ReferenceAutocomplete({
  ref,
  onSelect,
  types = [],
  value,
}: ReferenceAutocompleteProps & RefAttributes<HTMLInputElement>) {
  const [referenceElement, setReferenceElement] = useState<HTMLDivElement | null>(null)
  // The popover is as wide as the field it belongs to, not only no wider than it
  const referenceWidth = useElementSize(referenceElement)?.border.width
  const spaceBelow = useSpaceBelow(referenceElement)
  const popoverStyle = useMemo(
    () => ({
      maxHeight: spaceBelow === undefined ? undefined : spaceBelow - POPOVER_MARGIN,
      width: referenceWidth,
    }),
    [referenceWidth, spaceBelow],
  )

  const schema = useSchema()

  const {t} = useTranslation()

  const autocompleteId = useId()

  const [hits, setHits] = useState<AutocompleteSearchHit[]>([])
  const {handleSearch, searchState} = useSearch({
    allowEmptyQueries: true,
    initialState: {
      hits: [],
      loading: false,
      error: null,
      terms: {query: '', types},
    },
    onComplete: (result) => {
      setHits(result.hits.map(({hit}) => ({value: hit._id, hit})))
    },
    schema,
  })

  /**
   * Trigger non-debounced search query when autocomplete is manually opened
   */
  const handleAutocompleteOpenButtonClick = useCallback(() => {
    handleSearch({
      debounceTime: 0,
      options: {limit: 100},
      terms: {query: '', types},
    })
  }, [handleSearch, types])

  /**
   * Trigger debounced search queries on text input.
   *
   * When search query has been cleared (either via manual input or by closing autocomplete),
   * trigger an non-debounecd 'empty' search to clear search state terms and reset hits.
   */
  const handleQueryChange = useCallback(
    (query: string | null) => {
      if (query) {
        handleSearch({
          options: {limit: 100},
          terms: {query: query || '', types},
        })
      } else {
        handleSearch({
          debounceTime: 0,
          options: {limit: 0},
          terms: {query: '', types},
        })
      }
    },
    [handleSearch, types],
  )

  const handleSelect = useCallback(
    (val: string) => {
      const hit = hits.find((h) => h.value === val)?.hit
      if (hit) {
        onSelect?.({
          _ref: getPublishedId(hit._id),
          _type: hit._type,
        })
      }
    },
    [hits, onSelect],
  )
  const placeholderText = useMemo(() => {
    if (types.length === 0) {
      // "Search all documents"
      return t('search.action.search-all-types')
    }

    const {remainingCount, types: visibleTypes} = getDocumentTypesTruncated({types})
    const key =
      remainingCount > 0
        ? 'search.action.search-specific-types-truncated'
        : 'search.action.search-specific-types'

    // "Search for Author, Book" or "Search for Author, Book +2 more"
    return t(key, {
      count: remainingCount,
      types: visibleTypes,
      formatParams: {types: {style: 'short', type: 'unit'}},
    })
  }, [types, t])

  const renderOption = useCallback((option: AutocompleteSearchHit) => {
    return (
      <SearchResultItem
        disableIntentLink
        documentId={option.value}
        documentType={option.hit._type}
        layout="compact"
      />
    )
  }, [])

  const renderPopover = useCallback(
    (props: ReferenceComboboxPopoverProps, contentRef: Ref<HTMLDivElement>) => {
      const {content, hidden, inputElement, onMouseEnter, onMouseLeave} = props
      const hasResults = hits && hits.length > 0

      return (
        <Popover
          constrainSize
          content={
            <div ref={contentRef}>
              {hasResults
                ? content
                : searchState.terms.query && (
                    <div {...stylex.props(styles.noResults)}>
                      <HStack align="center" justify="center" xstyle={styles.fill}>
                        <Text
                          as="div"
                          hasCapsize
                          justify="center"
                          type="body"
                          wordBreak="break-word"
                          xstyle={mutedStyles.text}
                        >
                          <Translate
                            t={t}
                            i18nKey="new-document.no-results"
                            values={{searchQuery: searchState.terms.query}}
                          />
                        </Text>
                      </HStack>
                    </div>
                  )}
            </div>
          }
          fallbackPlacements={['bottom', 'bottom-end']}
          matchReferenceWidth
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          open={!searchState.loading && !hidden}
          overflow="auto"
          placement="bottom-start"
          radius={POPOVER_RADIUS}
          referenceElement={referenceElement || inputElement}
          style={popoverStyle}
        />
      )
    },
    [hits, popoverStyle, referenceElement, searchState.loading, searchState.terms.query, t],
  )

  return (
    <div ref={setReferenceElement}>
      <ReferenceCombobox
        aria-label={placeholderText}
        filterOption={NO_FILTER}
        id={autocompleteId}
        loading={searchState.loading}
        openButton={{onClick: handleAutocompleteOpenButtonClick}}
        options={hits}
        onQueryChange={handleQueryChange}
        onSelect={handleSelect}
        placeholder={placeholderText}
        ref={ref}
        renderOption={renderOption}
        renderPopover={renderPopover}
        value={value?._ref}
      />
    </div>
  )
}
