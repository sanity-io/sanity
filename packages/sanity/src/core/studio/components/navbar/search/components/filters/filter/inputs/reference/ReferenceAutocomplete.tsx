import {type ReferenceValue, type SchemaType} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useId, useMemo, useState, type RefAttributes} from 'react'

import {
  Autocomplete,
  type AutocompletePopupProps,
  Box,
  Flex,
  Text,
} from '../../../../../../../../../../kit'
import {useSchema} from '../../../../../../../../../hooks/useSchema'
import {useTranslation} from '../../../../../../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../../../../../../i18n/Translate'
import {type SearchHit} from '../../../../../../../../../search/common/types'
import {getPublishedId} from '../../../../../../../../../util/draftUtils'
import {useSearchState} from '../../../../../contexts/search/useSearchState'
import {useSearch} from '../../../../../hooks/useSearch'
import {getDocumentTypesTruncated} from '../../../../../utils/documentTypesTruncated'
import {SearchResultItem} from '../../../../searchResults/item/SearchResultItem'

const styles = stylex.create({
  styledText: {
    wordBreak: 'break-word',
  },
})

type AutocompleteSearchHit = {value: string} & SearchHit

interface ReferenceAutocompleteProps {
  onSelect?: (reference: ReferenceValue | null) => void
  types?: SchemaType[]
  value?: ReferenceValue | null
}

const NO_FILTER = () => true

export function ReferenceAutocomplete({
  ref,
  onSelect,
  types = [],
  value,
}: ReferenceAutocompleteProps & RefAttributes<HTMLInputElement>) {
  const [popupAnchor, setPopupAnchor] = useState<HTMLDivElement | null>(null)

  const schema = useSchema()

  const {
    state: {fullscreen},
  } = useSearchState()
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

  const renderPopup = useCallback(
    ({hasOptions, list, loading}: AutocompletePopupProps<AutocompleteSearchHit>) => {
      if (loading) return null
      if (hasOptions) return list
      if (!searchState.terms.query) return null
      return (
        <Box padding={4}>
          <Flex alignItems="center" height="100%" justifyContent="center">
            <Text align="center" muted as="div" trim={true} xstyle={styles.styledText}>
              <Translate
                t={t}
                i18nKey="new-document.no-results"
                values={{searchQuery: searchState.terms.query}}
              />
            </Text>
          </Flex>
        </Box>
      )
    },
    [searchState.terms.query, t],
  )

  return (
    <div ref={setPopupAnchor}>
      <Autocomplete
        aria-label={placeholderText}
        filterOption={NO_FILTER}
        fontSize={fullscreen ? 2 : 1}
        id={autocompleteId}
        loading={searchState.loading}
        openButton={{onClick: handleAutocompleteOpenButtonClick}}
        options={hits}
        onQueryChange={handleQueryChange}
        onSelect={handleSelect}
        placeholder={placeholderText}
        popupAnchor={popupAnchor}
        radius={2}
        ref={ref}
        renderOption={renderOption}
        renderPopup={renderPopup}
        value={value?._ref}
      />
    </div>
  )
}
