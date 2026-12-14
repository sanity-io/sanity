import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {memo} from 'react'

import {StudioCard} from '../../../../../../../../astryx'
import {mutedStyles} from '../../../../../../../../form/inputs/arrays/common/typography'
import {type FilterMenuItemHeader} from '../../../../types'

const styles = stylex.create({
  root: {
    paddingBlockStart: primitives['--sanity-space-1'],
  },
})

interface MenuItemHeaderFields {
  item: FilterMenuItemHeader
}

export const MenuItemHeader = memo(function MenuItemHeader({item}: MenuItemHeaderFields) {
  return (
    <div {...stylex.props(styles.root)}>
      <StudioCard borderBottom paddingX={2} paddingY={3} tone={item?.tone}>
        <Text
          as="div"
          hasCapsize
          hasTruncateTooltip={false}
          maxLines={1}
          type="label"
          xstyle={mutedStyles.text}
        >
          {item.title}
        </Text>
      </StudioCard>
    </div>
  )
})
