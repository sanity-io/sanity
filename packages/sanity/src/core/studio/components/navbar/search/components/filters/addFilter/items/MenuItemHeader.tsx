import * as stylex from '@stylexjs/stylex'
import {memo} from 'react'

import {Box, Card, Text} from '../../../../../../../../../kit'
import {type FilterMenuItemHeader} from '../../../../types'

const styles = stylex.create({
  title: {color: 'var(--card-muted-fg-color)'},
})

interface MenuItemHeaderFields {
  item: FilterMenuItemHeader
}

export const MenuItemHeader = memo(function MenuItemHeader({item}: MenuItemHeaderFields) {
  return (
    <Box paddingTop={1}>
      <Card borderBottom paddingX={2} paddingY={3} tone={item?.tone}>
        <Text
          muted
          size={1}
          truncate={1}
          weight="medium"
          as="div"
          trim={true}
          xstyle={styles.title}
        >
          {item.title}
        </Text>
      </Card>
    </Box>
  )
})
