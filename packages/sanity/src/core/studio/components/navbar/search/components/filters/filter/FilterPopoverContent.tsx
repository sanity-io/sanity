import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'

import {type SearchFilter} from '../../../types'
import {FilterForm} from './FilterForm'

const styles = stylex.create({
  container: {
    maxWidth: '480px',
    minWidth: '150px',
    overflow: {
      'default': 'hidden',
      '@supports (overflow: clip)': 'clip',
    },
    width: '100%',
  },
})

interface FilterPopoverContentProps {
  filter: SearchFilter
}

export function FilterPopoverContent({filter}: FilterPopoverContentProps) {
  return (
    <VStack xstyle={styles.container}>
      <FilterForm filter={filter} />
    </VStack>
  )
}
