import {Text, Box} from '@sanity/ui'
import {memo} from 'react'

import {toneProps} from '../../../../../../../../../ui-components/tones/tones'
import {type FilterMenuItemHeader} from '../../../../types'

interface MenuItemHeaderFields {
  item: FilterMenuItemHeader
}

export const MenuItemHeader = memo(function MenuItemHeader({item}: MenuItemHeaderFields) {
  return (
    <Box paddingTop={1}>
      <Box {...toneProps(item?.tone)} borderBottom paddingX={2} paddingY={3}>
        <Text
          muted
          size={1}
          truncate={1}
          weight="medium"
          as="div"
          trim={true}
          style={{color: 'var(--card-muted-fg-color)'}}
        >
          {item.title}
        </Text>
      </Box>
    </Box>
  )
})
