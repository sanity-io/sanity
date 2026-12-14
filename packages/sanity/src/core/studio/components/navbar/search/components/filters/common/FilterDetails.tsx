import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import * as stylex from '@stylexjs/stylex'
import {Fragment} from 'react'

import {Box, Flex, Icon, Text, VStack} from '../../../../../../../../kit'
import {useSearchState} from '../../../contexts/search/useSearchState'
import {type SearchFilter} from '../../../types'
import {getFieldFromFilter} from '../../../utils/filterUtils'
import {FilterTitle} from '../../common/FilterTitle'
import {FilterIcon} from './FilterIcon'

const styles = stylex.create({
  pathSeparator: {
    opacity: 0.75,
    paddingLeft: '0.25em',
    paddingRight: '0.25em',
  },
  pathIcon: {
    margin: '-0.3125rem',
  },
  noShrink: {
    flexShrink: 0,
  },
  title: {
    color: 'var(--card-fg-color)',
  },
})

interface FilterDetailsProps {
  filter: SearchFilter
}

export function FilterDetails({filter}: FilterDetailsProps) {
  const {
    state: {definitions},
  } = useSearchState()
  const fieldDefinition = getFieldFromFilter(definitions.fields, filter)

  return (
    <VStack gap={2}>
      {/* Path */}
      {fieldDefinition?.titlePath && fieldDefinition.titlePath?.length > 1 && (
        <Box marginLeft={4}>
          <Text muted size={0} as="div" trim={true}>
            {fieldDefinition.titlePath.slice(0, -1).map((pathTitle, index) => {
              return (
                <Fragment
                  // oxlint-disable-next-line no-array-index-key
                  key={index}
                >
                  <span>{pathTitle}</span>
                  {index !== fieldDefinition.titlePath.length - 2 && (
                    <span {...stylex.props(styles.pathSeparator)}>
                      <Icon size={0} icon={ChevronRightIcon} xstyle={styles.pathIcon} />
                    </span>
                  )}
                </Fragment>
              )
            })}
          </Text>
        </Box>
      )}

      <Flex alignItems="flex-start" gap={3}>
        <Flex xstyle={styles.noShrink}>
          <FilterIcon filter={filter} />
        </Flex>
        <Text size={1} weight="medium" as="div" trim={true} xstyle={styles.title}>
          <FilterTitle filter={filter} />
        </Text>
      </Flex>
    </VStack>
  )
}
