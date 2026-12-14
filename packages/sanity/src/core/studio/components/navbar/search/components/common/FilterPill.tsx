import {Box} from '@sanity/ui'
import {clsx} from 'clsx'

import {toneProps} from '../../../../../../../ui-components/tones/tones'
import {type SearchFilter} from '../../types'
import {FilterLabel} from './FilterLabel'
import {filterPillCard} from './FilterPill.css'

interface FilterPillProps {
  filter: SearchFilter
}

export function FilterPill({filter}: FilterPillProps) {
  const {className, ...tone} = toneProps('primary')

  return (
    <Box {...tone} border className={clsx(filterPillCard, className)} padding={2} radius={2}>
      <FilterLabel filter={filter} />
    </Box>
  )
}
