import * as stylex from '@stylexjs/stylex'

import {Flex} from '../../../../../../../../kit'
import {type SearchFilter} from '../../../types'
import {FilterForm} from './FilterForm'

const styles = stylex.create({
  containerFlex: {
    maxWidth: 480,
    overflow: 'clip',
    width: '100%',
    minWidth: 150,
  },
})

interface FilterPopoverContentProps {
  filter: SearchFilter
}

export function FilterPopoverContent({filter}: FilterPopoverContentProps) {
  return (
    <Flex flexDirection="column" xstyle={styles.containerFlex}>
      <FilterForm filter={filter} />
    </Flex>
  )
}
