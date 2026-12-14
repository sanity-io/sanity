import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import * as stylex from '@stylexjs/stylex'
import {Fragment} from 'react'

import {
  iconSizeStyles,
  mutedStyles,
} from '../../../../../../../form/inputs/arrays/common/typography'
import {useSearchState} from '../../../contexts/search/useSearchState'
import {type SearchFilter} from '../../../types'
import {getFieldFromFilter} from '../../../utils/filterUtils'
import {FilterTitle} from '../../common/FilterTitle'
import {FilterIcon} from './FilterIcon'

const styles = stylex.create({
  path: {
    marginInlineStart: primitives['--sanity-space-4'],
  },
  separator: {
    opacity: 0.75,
    paddingInline: '0.25em',
  },
  chevron: {
    verticalAlign: 'middle',
  },
  // The icon is taller than the line of text it sits next to, and must not grow the row
  icon: {
    alignItems: 'center',
    display: 'flex',
    flexShrink: 0,
    height: '10px',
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
        <div {...stylex.props(styles.path)}>
          <Text as="div" hasCapsize size="xsm" xstyle={mutedStyles.text}>
            {fieldDefinition.titlePath.slice(0, -1).map((pathTitle, index) => {
              return (
                <Fragment
                  // oxlint-disable-next-line no-array-index-key
                  key={index}
                >
                  <span>{pathTitle}</span>
                  {index !== fieldDefinition.titlePath.length - 2 && (
                    <span {...stylex.props(styles.separator)}>
                      <Icon
                        icon={ChevronRightIcon}
                        xstyle={[iconSizeStyles.size0, styles.chevron]}
                      />
                    </span>
                  )}
                </Fragment>
              )
            })}
          </Text>
        </div>
      )}

      <HStack align="start" gap={3}>
        <div {...stylex.props(styles.icon)}>
          <FilterIcon filter={filter} />
        </div>
        <Text as="div" color="inherit" hasCapsize type="label">
          <FilterTitle filter={filter} />
        </Text>
      </HStack>
    </VStack>
  )
}
