import {Icon} from '@astryxdesign/core/Icon'
import {UnknownIcon} from '@sanity/icons/Unknown'
import * as stylex from '@stylexjs/stylex'

import {iconSizeStyles} from '../../../../../../../form/inputs/arrays/common/typography'
import {useSearchState} from '../../../contexts/search/useSearchState'
import {getFilterDefinition} from '../../../definitions/filters'
import {type SearchFilter} from '../../../types'

const styles = stylex.create({
  icon: {
    color: 'var(--card-fg-color)',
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

  return <Icon icon={filterIcon ?? UnknownIcon} xstyle={[iconSizeStyles.size1, styles.icon]} />
}
