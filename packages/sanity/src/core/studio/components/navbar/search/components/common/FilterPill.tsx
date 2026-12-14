import {Card} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'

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
    <Card
      border
      className={stylex.props(styles.filterPillCard).className}
      padding={2}
      radius={2}
      tone="primary"
    >
      <FilterLabel filter={filter} />
    </Card>
  )
}
