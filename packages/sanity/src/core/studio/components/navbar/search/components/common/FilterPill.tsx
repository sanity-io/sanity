import * as stylex from '@stylexjs/stylex'

import {Card} from '../../../../../../../kit'
import {type SearchFilter} from '../../types'
import {FilterLabel} from './FilterLabel'

const styles = stylex.create({
  filterPillCard: {
    cursor: 'default',
  },
})

interface FilterPillProps {
  filter: SearchFilter
}

export function FilterPill({filter}: FilterPillProps) {
  return (
    <Card border xstyle={styles.filterPillCard} padding={2} radius={2} tone="primary">
      <FilterLabel filter={filter} />
    </Card>
  )
}
