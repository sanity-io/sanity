import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo, useRef} from 'react'

import {Button} from '../../../../../../../ui-components/button/Button'
import {StudioCard, useMediaIndex} from '../../../../../../astryx'
import {CommandList} from '../../../../../../components/commandList/CommandList'
import {
  type CommandListHandle,
  type CommandListRenderItemCallback,
} from '../../../../../../components/commandList/types'
import {mutedStyles} from '../../../../../../form/inputs/arrays/common/typography'
import {useTranslation} from '../../../../../../i18n/hooks/useTranslation'
import {useSearchState} from '../../contexts/search/useSearchState'
import {type RecentSearch, useRecentSearchesStore} from '../../datastores/recentSearches'
import {Instructions} from '../Instructions'
import {RecentSearchItem} from './item/RecentSearchItem'

const styles = stylex.create({
  root: {
    flex: 1,
    overflowX: 'hidden',
    overflowY: 'auto',
    position: 'relative',
  },
  label: {
    paddingBlockEnd: primitives['--sanity-space-2'],
    paddingBlockStart: primitives['--sanity-space-4'],
    paddingInline: primitives['--sanity-space-3'],
  },
  clear: {
    paddingBlockEnd: primitives['--sanity-space-2'],
    paddingBlockStart: primitives['--sanity-space-1'],
    paddingInline: primitives['--sanity-space-2'],
  },
})

const VIRTUAL_LIST_RECENT_SEARCH_ITEM_HEIGHT = 36 // px

// Max character count of selected document types (combined) by breakpoint
const MAX_COMBINED_TYPE_COUNT_SMALL = 20
const MAX_COMBINED_TYPE_COUNT_LARGE = 40

interface RecentSearchesProps {
  inputElement?: HTMLInputElement | null
}

export function RecentSearches({inputElement}: RecentSearchesProps) {
  const {
    dispatch,
    state: {filtersVisible, fullscreen},
  } = useSearchState()
  const recentSearchesStore = useRecentSearchesStore()
  const recentSearches = useMemo(
    () => recentSearchesStore?.getRecentSearches(),
    [recentSearchesStore],
  )

  const commandListRef = useRef<CommandListHandle | null>(null)

  const {t} = useTranslation()

  /**
   * Remove terms from local storage.
   * Also re-focus input (on non-touch devices)
   */
  const handleClearRecentSearchesClick = useCallback(() => {
    if (recentSearchesStore) {
      recentSearchesStore.removeSearch()
    }
    commandListRef?.current?.focusInputElement()
  }, [recentSearchesStore])

  const mediaIndex = useMediaIndex()

  const maxVisibleTypePillChars = useMemo(() => {
    return mediaIndex < 2 ? MAX_COMBINED_TYPE_COUNT_SMALL : MAX_COMBINED_TYPE_COUNT_LARGE
  }, [mediaIndex])

  const renderItem = useCallback<CommandListRenderItemCallback<RecentSearch>>(
    (item, {virtualIndex}) => {
      return (
        <RecentSearchItem
          index={virtualIndex}
          maxVisibleTypePillChars={maxVisibleTypePillChars}
          paddingBottom={1}
          value={item}
        />
      )
    },
    [maxVisibleTypePillChars],
  )

  const hasRecentSearches = !!recentSearches.length

  return (
    <StudioCard
      borderTop={hasRecentSearches || (!hasRecentSearches && !filtersVisible && fullscreen)}
      xstyle={styles.root}
    >
      {recentSearches.length > 0 ? (
        <>
          <div {...stylex.props(styles.label)}>
            <Text as="div" hasCapsize type="label" xstyle={mutedStyles.text}>
              {t('search.recent-searches-label')}
            </Text>
          </div>
          <div>
            <CommandList
              activeItemDataAttr="data-hovered"
              ariaLabel={t('search.recent-searches-aria-label')}
              inputElement={inputElement}
              initialIndex={0}
              itemHeight={VIRTUAL_LIST_RECENT_SEARCH_ITEM_HEIGHT}
              items={recentSearches}
              paddingX={2}
              paddingY={1}
              renderItem={renderItem}
            />
          </div>
          <div {...stylex.props(styles.clear)}>
            <Button
              mode="bleed"
              onClick={handleClearRecentSearchesClick}
              tone="default"
              text={t('search.action.clear-recent-searches')}
              muted
            />
          </div>
        </>
      ) : (
        !filtersVisible && fullscreen && <Instructions />
      )}
    </StudioCard>
  )
}
