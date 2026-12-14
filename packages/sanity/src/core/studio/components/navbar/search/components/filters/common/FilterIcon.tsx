import {UnknownIcon} from '@sanity/icons/Unknown'
import * as stylex from '@stylexjs/stylex'

import {Icon} from '../../../../../../../../kit'
import {useSearchState} from '../../../contexts/search/useSearchState'
import {getFilterDefinition} from '../../../definitions/filters'
import {type SearchFilter} from '../../../types'

const styles = stylex.create({
  icon: {
    color: 'var(--card-fg-color)',
    margin: '-0.375rem',
  },
})

interface FilterIconProps {
  filter: SearchFilter
}

export function FilterIcon({filter}: FilterIconProps) {
  const {
    state: {definitions},
  } = useSearchState()

  const filterIcon = getFilterDefinition(definitions.filters, filter.filterName)?.icon
  return <Icon size={1} icon={filterIcon ?? UnknownIcon} xstyle={styles.icon} />
}
