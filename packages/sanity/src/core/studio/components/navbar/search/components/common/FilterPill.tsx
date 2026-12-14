import * as stylex from '@stylexjs/stylex'

import {StudioCard} from '../../../../../../astryx'
import {type SearchFilter} from '../../types'
import {FilterLabel} from './FilterLabel'

const styles = stylex.create({
  card: {
    cursor: 'default',
  },
})

interface FilterPillProps {
  filter: SearchFilter
}

export function FilterPill({filter}: FilterPillProps) {
  return (
    <StudioCard border padding={2} radius={2} tone="primary" xstyle={styles.card}>
      <FilterLabel filter={filter} />
    </StudioCard>
  )
}
