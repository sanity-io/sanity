import * as stylex from '@stylexjs/stylex'
import {Flex} from 'ui5'

import {specificity} from '../../../../../../../../kit/specificity.stylex'
import {type SearchFilter} from '../../../types'
import {FilterForm} from './FilterForm'

const styles = stylex.create({
  containerFlex: {
    maxWidth: 480,
    overflow: 'clip',
    width: '100%',
    minWidth: {default: null, [specificity.outrank]: 150},
  },
})

interface FilterPopoverContentProps {
  filter: SearchFilter
}

export function FilterPopoverContent({filter}: FilterPopoverContentProps) {
  return (
    <Flex className={stylex.props(styles.containerFlex).className} flexDirection="column">
      <FilterForm filter={filter} />
    </Flex>
  )
}
