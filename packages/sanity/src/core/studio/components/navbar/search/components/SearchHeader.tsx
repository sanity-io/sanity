import {HStack} from '@astryxdesign/core/HStack'
import {Spinner} from '@astryxdesign/core/Spinner'
import {ArrowLeftIcon} from '@sanity/icons/ArrowLeft'
import {ControlsIcon} from '@sanity/icons/Controls'
import {SearchIcon} from '@sanity/icons/Search'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useEffect, useRef, type RefAttributes} from 'react'

import {Button} from '../../../../../../ui-components/button/Button'
import {StudioCard} from '../../../../../astryx'
import {StatusButton} from '../../../../../components/StatusButton'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {useSearchState} from '../contexts/search/useSearchState'
import {hasSearchableTerms} from '../utils/hasSearchableTerms'
import {CustomTextInput} from './common/CustomTextInput'

const styles = stylex.create({
  root: {
    flex: 'none',
  },
  field: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  filterToggle: {
    lineHeight: 0,
    position: 'relative',
  },
})

interface SearchHeaderProps {
  ariaInputLabel?: string
  onClose?: () => void
}

/**
 * @internal
 */
export function SearchHeader({
  ref,
  ariaInputLabel,
  onClose,
}: SearchHeaderProps & RefAttributes<HTMLInputElement>) {
  const isMountedRef = useRef(false)

  const {t} = useTranslation()
  const {
    dispatch,
    state: {
      filters,
      filtersVisible,
      fullscreen,
      result: {loading},
      terms,
    },
  } = useSearchState()
  const {types, query} = terms

  const hasValidTerms = hasSearchableTerms({terms})
  const ariaLabel =
    ariaInputLabel || hasValidTerms
      ? t('search.search-results-aria-label')
      : t('search.recent-searches-aria-label')

  const handleFiltersToggle = useCallback(
    () => dispatch({type: 'FILTERS_VISIBLE_SET', visible: !filtersVisible}),
    [dispatch, filtersVisible],
  )
  const handleQueryChange = useCallback(
    (nextQuery: string) => dispatch({type: 'TERMS_QUERY_SET', query: nextQuery}),
    [dispatch],
  )

  /**
   * Always show filters on non-fullscreen mode
   */
  useEffect(() => {
    if (!fullscreen) {
      dispatch({type: 'FILTERS_VISIBLE_SET', visible: true})
    }
  }, [dispatch, fullscreen])

  useEffect(() => {
    isMountedRef.current = true
  }, [])

  const notificationBadgeVisible = filters.length > 0 || types.length > 0

  return (
    <StudioCard xstyle={styles.root}>
      <HStack align="center" gap={fullscreen ? 2 : 1} padding={fullscreen ? 2 : 1}>
        {/* (Fullscreen) Close button */}
        {fullscreen && (
          <Button
            aria-label={t('search.action.close-search-aria-label')}
            icon={ArrowLeftIcon}
            mode="bleed"
            onClick={onClose}
            size="large"
            tooltipProps={{content: t('search.action.close-search-aria-label')}}
          />
        )}

        {/* Search field */}
        <div {...stylex.props(styles.field)}>
          <CustomTextInput
            autoComplete="off"
            hasBackground={fullscreen}
            hasClear={!!query}
            hasSpellCheck={false}
            isLabelHidden
            label={ariaLabel}
            onChange={handleQueryChange}
            placeholder={t('search.placeholder')}
            ref={ref}
            size={fullscreen ? 'lg' : 'md'}
            startIcon={loading ? <Spinner shade="subtle" size="sm" /> : SearchIcon}
            value={query}
          />
        </div>

        {/* Filter toggle */}
        {fullscreen && (
          <div {...stylex.props(styles.filterToggle)}>
            <StatusButton
              aria-expanded={filtersVisible}
              aria-label={t('search.action.toggle-filters-aria-label', {
                context: filtersVisible ? 'hide' : 'show',
              })}
              icon={ControlsIcon}
              mode="bleed"
              onClick={handleFiltersToggle}
              selected={filtersVisible}
              size="large"
              tone={notificationBadgeVisible ? 'primary' : undefined}
              tooltipProps={{
                content: t('search.action.toggle-filters-label', {
                  context: filtersVisible ? 'hide' : 'show',
                }),
              }}
            />
          </div>
        )}
      </HStack>
    </StudioCard>
  )
}
