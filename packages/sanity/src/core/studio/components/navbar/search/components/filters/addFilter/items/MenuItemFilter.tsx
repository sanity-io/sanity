import * as stylex from '@stylexjs/stylex'
import {memo, useCallback} from 'react'

import {Box, Button} from '../../../../../../../../../kit'
import {useSearchState} from '../../../../contexts/search/useSearchState'
import {type FilterMenuItemFilter} from '../../../../types'
import {getFilterKey} from '../../../../utils/filterUtils'
import {hoveredBleedStyle} from '../../../common/hoveredStyles'
import {type MarginProps, type PaddingProps} from '../../../common/spacingProps'
import {FilterDetails} from '../../common/FilterDetails'
import {FilterTooltip} from './FilterTooltip'

const styles = stylex.create({
  button: {
    position: 'relative',
    whiteSpace: 'normal',
  },
  fill: {
    width: '100%',
  },
})

interface FilterMenuItemProps extends MarginProps, PaddingProps {
  item: FilterMenuItemFilter
  onClose: () => void
}

export const MenuItemFilter = memo(function MenuItemFilter({
  item,
  onClose,
  ...rest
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

  return (
    <Box {...rest}>
      <FilterTooltip
        fieldDefinition={item.fieldDefinition}
        filterDefinition={item.filterDefinition}
        visible={tooltipEnabled}
      >
        {/* This div is needed to make the tooltip work on a disabled button */}
        <div {...stylex.props(styles.fill)}>
          <Button
            disabled={isAlreadyActive}
            fontSize={1}
            justify="flex-start"
            mode="bleed"
            onClick={isAlreadyActive ? undefined : handleClick}
            padding={0}
            tabIndex={-1}
            tone={item?.tone}
            width="fill"
            xstyle={[styles.button, hoveredBleedStyle(item?.tone)]}
          >
            <Box padding={3}>
              <FilterDetails filter={item.filter} />
            </Box>
          </Button>
        </div>
      </FilterTooltip>
    </Box>
  )
})
