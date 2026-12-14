import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {memo, useCallback} from 'react'

import {
  selectableStyle,
  selectableVars,
} from '../../../../../../../../../ui-components/_shared/selectable'
import {spacePx} from '../../../../../../../../../ui-components/_shared/space'
import {useSearchState} from '../../../../contexts/search/useSearchState'
import {type FilterMenuItemFilter} from '../../../../types'
import {getFilterKey} from '../../../../utils/filterUtils'
import {FilterDetails} from '../../common/FilterDetails'
import {FilterTooltip} from './FilterTooltip'

const styles = stylex.create({
  button: {
    appearance: 'none',
    borderRadius: primitives['--sanity-radius-2'],
    borderStyle: 'solid',
    borderWidth: 1,
    boxSizing: 'border-box',
    cursor: 'default',
    display: 'flex',
    font: 'inherit',
    justifyContent: 'flex-start',
    margin: 0,
    padding: 0,
    position: 'relative',
    textAlign: 'start',
    whiteSpace: 'normal',
    width: '100%',
  },
  content: {
    padding: primitives['--sanity-space-3'],
  },
})

interface FilterMenuItemProps {
  item: FilterMenuItemFilter
  onClose: () => void
  /** A `@sanity/ui` 4 spacing index. */
  paddingBottom?: number
}

export const MenuItemFilter = memo(function MenuItemFilter({
  item,
  onClose,
  paddingBottom,
}: FilterMenuItemProps) {
  const {
    dispatch,
    state: {filters},
  } = useSearchState()

  const handleClick = useCallback(() => {
    dispatch({filter: item.filter, type: 'TERMS_FILTERS_ADD'})
    onClose?.()
  }, [dispatch, item.filter, onClose])

  const isAlreadyActive = !!filters.find((f) => getFilterKey(f) === getFilterKey(item.filter))

  // Only enable tooltips if an associated field definition exists, or the filter has a valid description
  const tooltipEnabled = !!(item.fieldDefinition || item.filterDefinition.description)

  const {className, style} = stylex.props(selectableStyle, styles.button)

  return (
    <div style={{paddingBottom: paddingBottom !== undefined ? spacePx(paddingBottom) : undefined}}>
      <button
        className={className}
        disabled={isAlreadyActive}
        onClick={isAlreadyActive ? undefined : handleClick}
        style={{
          ...style,
          ...selectableVars('bleed', item.tone ?? 'default', {disabled: isAlreadyActive}),
        }}
        tabIndex={-1}
        type="button"
      >
        <FilterTooltip
          fieldDefinition={item.fieldDefinition}
          filterDefinition={item.filterDefinition}
          visible={tooltipEnabled}
        >
          <div {...stylex.props(styles.content)}>
            <FilterDetails filter={item.filter} />
          </div>
        </FilterTooltip>
      </button>
    </div>
  )
})
