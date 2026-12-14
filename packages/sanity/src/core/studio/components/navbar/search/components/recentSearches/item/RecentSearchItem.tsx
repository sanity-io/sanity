import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ClockIcon} from '@sanity/icons/Clock'
import {CloseIcon} from '@sanity/icons/Close'
import {useTelemetry} from '@sanity/telemetry/react'
import * as stylex from '@stylexjs/stylex'
import {type MouseEvent, useCallback} from 'react'

import {spacePx} from '../../../../../../../../ui-components/_shared/space'
import {StudioCard} from '../../../../../../../astryx'
import {
  iconSizeStyles,
  mutedStyles,
} from '../../../../../../../form/inputs/arrays/common/typography'
import {RecentSearchClicked} from '../../../__telemetry__/search.telemetry'
import {useSearchState} from '../../../contexts/search/useSearchState'
import {type RecentSearch, useRecentSearchesStore} from '../../../datastores/recentSearches'
import {DocumentTypesPill} from '../../common/DocumentTypesPill'
import {FilterPill} from '../../common/FilterPill'

export interface RecentSearchesProps {
  index: number
  maxVisibleTypePillChars?: number
  /** A `@sanity/ui` 4 spacing index. */
  paddingBottom?: number
  value: RecentSearch
}

const DEFAULT_COMBINED_TYPE_COUNT = 40

const styles = stylex.create({
  root: {
    // The row the command list has made its active one looks as if the pointer were over it
    backgroundColor: {
      'default': `var(--card-bg-color, ${semantic['--sanity-color-surface-default-bg']})`,
      ':is([data-hovered])': semantic['--sanity-color-selectable-default-hovered-bg'],
    },
    cursor: 'default',
    width: '100%',
  },
  paddingBottom: (value: string) => ({paddingBottom: value}),
  row: {
    alignItems: 'stretch',
    display: 'flex',
    minWidth: 0,
  },
  iconColumn: {
    alignItems: 'flex-start',
    display: 'flex',
    flexShrink: 0,
    paddingBlock: primitives['--sanity-space-2'],
  },
  // The icon sits on the line of the first row of text and is not allowed to grow it
  iconLine: {
    alignItems: 'center',
    display: 'flex',
    height: '12px',
  },
  content: {
    alignItems: 'stretch',
    display: 'flex',
    flexBasis: '0%',
    flexGrow: 1,
    flexWrap: 'wrap',
    gap: primitives['--sanity-space-2'],
    justifyContent: 'flex-start',
    marginInlineStart: primitives['--sanity-space-3'],
    minWidth: 0,
  },
  query: {
    alignItems: 'center',
    display: 'flex',
    flexShrink: 2,
    maxWidth: '100%',
    minWidth: 0,
    paddingBlock: primitives['--sanity-space-2'],
  },
  pills: {
    flexShrink: 3,
  },
  closeColumn: {
    alignItems: 'center',
    display: 'flex',
  },
  close: {
    opacity: {
      'default': 0.8,
      '@media (hover: hover)': {
        'default': 0.8,
        ':hover': 0.4,
      },
    },
    padding: primitives['--sanity-space-2'],
    visibility: {
      'default': 'visible',
      '@media (hover: hover)': {
        default: 'hidden',
        [stylex.when.ancestor(':hover')]: 'visible',
      },
    },
  },
  closeIcon: {
    height: '13px',
    width: '13px',
  },
})

export function RecentSearchItem({
  index,
  maxVisibleTypePillChars = DEFAULT_COMBINED_TYPE_COUNT,
  paddingBottom,
  value,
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
    <div
      {...stylex.props(paddingBottom !== undefined && styles.paddingBottom(spacePx(paddingBottom)))}
    >
      <StudioCard
        as="button"
        onClick={handleClick}
        paddingLeft={3}
        paddingRight={1}
        paddingY={1}
        radius={2}
        tabIndex={-1}
        type="button"
        xstyle={[styles.root, stylex.defaultMarker()]}
      >
        <div {...stylex.props(styles.row)}>
          <div {...stylex.props(styles.iconColumn)}>
            <div {...stylex.props(styles.iconLine)}>
              <Icon icon={ClockIcon} xstyle={[iconSizeStyles.size1, mutedStyles.text]} />
            </div>
          </div>

          <div {...stylex.props(styles.content)}>
            {/* Text query */}
            {value.query && (
              <div {...stylex.props(styles.query)}>
                <Text
                  as="div"
                  hasCapsize
                  hasTruncateTooltip={false}
                  maxLines={1}
                  type="label"
                  xstyle={mutedStyles.text}
                >
                  {value.query}
                </Text>
              </div>
            )}
            {/* Document type */}
            {value.types.length > 0 && (
              <div {...stylex.props(styles.pills)}>
                <DocumentTypesPill availableCharacters={availableCharacters} types={value.types} />
              </div>
            )}
            {/* Filters */}
            {value?.filters?.map((filter, i) => {
              // oxlint-disable-next-line no-array-index-key
              return <FilterPill key={i} filter={filter} />
            })}
          </div>

          {/* TODO: this is neither semantic nor accessible, consider revising */}
          <div {...stylex.props(styles.closeColumn)}>
            <div {...stylex.props(styles.close)} onClick={handleDelete}>
              <HStack align="center">
                <Icon icon={CloseIcon} xstyle={[iconSizeStyles.size1, styles.closeIcon]} />
              </HStack>
            </div>
          </div>
        </div>
      </StudioCard>
    </div>
  )
}
