import {ClockIcon} from '@sanity/icons/Clock'
import {CloseIcon} from '@sanity/icons/Close'
import {useTelemetry} from '@sanity/telemetry/react'
import * as stylex from '@stylexjs/stylex'
import {type MouseEvent, useCallback} from 'react'

import {Box, Button, Flex, Icon, Text} from '../../../../../../../../kit'
import {RecentSearchClicked} from '../../../__telemetry__/search.telemetry'
import {useSearchState} from '../../../contexts/search/useSearchState'
import {type RecentSearch, useRecentSearchesStore} from '../../../datastores/recentSearches'
import {DocumentTypesPill} from '../../common/DocumentTypesPill'
import {FilterPill} from '../../common/FilterPill'
import {hoveredBleedStyle} from '../../common/hoveredStyles'
import {type MarginProps, type PaddingProps} from '../../common/spacingProps'

export interface RecentSearchesProps extends MarginProps, PaddingProps {
  index: number
  maxVisibleTypePillChars?: number
  value: RecentSearch
}

const DEFAULT_COMBINED_TYPE_COUNT = 40

const styles = stylex.create({
  button: {
    cursor: 'default',
    width: '100%',
  },
  clockIcon: {
    margin: '-0.3125rem -0.375rem',
  },
  closeIcon: {
    margin: '-0.375rem',
  },
  // The delete control only shows while the row is hovered, on devices that can hover
  closeButton: {
    opacity: {
      'default': 0.8,
      ':hover': {
        'default': 0.8,
        '@media (hover: hover)': 0.4,
      },
    },
    pointerEvents: 'auto',
    visibility: {
      'default': 'hidden',
      '@media (hover: hover)': {
        default: 'hidden',
        [stylex.when.ancestor(':hover')]: 'visible',
      },
    },
  },
  query: {
    flexShrink: 2,
  },
  pills: {
    flexShrink: 3,
  },
  content: {
    width: '100%',
  },
  queryText: {
    maxWidth: '100%',
  },
})

export function RecentSearchItem({
  index,
  maxVisibleTypePillChars = DEFAULT_COMBINED_TYPE_COUNT,
  value,
  ...rest
}: RecentSearchesProps) {
  const {dispatch} = useSearchState()
  const recentSearchesStore = useRecentSearchesStore()
  const telemetry = useTelemetry()

  // Determine how many characters are left to render type pills
  const availableCharacters = maxVisibleTypePillChars - value.query.length

  const handleClick = useCallback(() => {
    dispatch({type: 'TERMS_SET', filters: value?.filters, terms: value})

    // Add to Local Storage
    if (recentSearchesStore) {
      recentSearchesStore?.addSearch(value, value?.filters)
    }

    telemetry.log(RecentSearchClicked)
  }, [dispatch, recentSearchesStore, telemetry, value])

  const handleDelete = useCallback(
    (event: MouseEvent) => {
      event.stopPropagation()
      // Remove from Local Storage
      if (recentSearchesStore) {
        recentSearchesStore?.removeSearchAtIndex(index)
      }
    },
    [index, recentSearchesStore],
  )

  return (
    <Box {...rest}>
      <Button
        mode="bleed"
        onClick={handleClick}
        paddingLeft={3}
        paddingRight={1}
        paddingY={1}
        justify="flex-start"
        tabIndex={-1}
        xstyle={[styles.button, hoveredBleedStyle(), stylex.defaultMarker()]}
      >
        <Flex alignItems="stretch" xstyle={styles.content}>
          {/* Combination of <Flex> and a zero-width character to ensure icon is optically aligned with adjacent text */}
          <Flex alignItems="flex-start" paddingY={2}>
            <Icon muted size={1} icon={ClockIcon} xstyle={styles.clockIcon} />
            <Text as="div" trim={true}>
              &#8203;
            </Text>
          </Flex>

          <Flex
            alignItems="stretch"
            flexBasis="0%"
            flexGrow={1}
            gap={2}
            justifyContent="flex-start"
            marginLeft={3}
            flexWrap="wrap"
          >
            {/* Text query */}
            {value.query && (
              <Flex alignItems="center" paddingY={2} xstyle={styles.query}>
                <Text
                  muted
                  size={1}
                  truncate={1}
                  weight="medium"
                  as="div"
                  trim={true}
                  xstyle={styles.queryText}
                >
                  {value.query}
                </Text>
              </Flex>
            )}
            {/* Document type */}
            {value.types.length > 0 && (
              <Box xstyle={styles.pills}>
                <DocumentTypesPill availableCharacters={availableCharacters} types={value.types} />
              </Box>
            )}
            {/* Filters */}
            {value?.filters?.map((filter, i) => {
              // oxlint-disable-next-line no-array-index-key
              return <FilterPill key={i} filter={filter} />
            })}
          </Flex>

          {/* TODO: this is neither semantic nor accessible, consider revising */}
          <Flex alignItems="center">
            <div aria-hidden="true" onClick={handleDelete} {...stylex.props(styles.closeButton)}>
              <Flex padding={2}>
                <Icon size={1} icon={CloseIcon} xstyle={styles.closeIcon} />
              </Flex>
            </div>
          </Flex>
        </Flex>
      </Button>
    </Box>
  )
}
