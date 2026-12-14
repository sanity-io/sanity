import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import * as stylex from '@stylexjs/stylex'
import {memo} from 'react'

import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {VariantMark} from '../../../variants/components/VariantMark'
import {getVariantConditionsText, getVariantTitle} from '../../../variants/tool/util'
import {type SystemVariant} from '../../../variants/types'

const layout = stylex.create({
  padding8: {padding: 8},
})

// Which variant a release document targets: ◆ diamond + the variant title, with the full
// conditions ("flags") on hover.
function VariantCell({variant}: {variant: SystemVariant}) {
  const conditions = getVariantConditionsText(variant.conditions)

  return (
    <Tooltip
      portal
      placement="bottom-start"
      disabled={!conditions}
      content={
        conditions ? (
          <div {...stylex.props(layout.padding8)}>
            <Text as="div" hasCapsize type="supporting">
              {conditions}
            </Text>
          </div>
        ) : undefined
      }
    >
      <HStack align="center" gap={2}>
        <VariantMark size="inline" />
        {/* flex + min-width:0 lets the label shrink below its content width so a long variant name
            truncates with an ellipsis instead of overflowing the column. */}
        <Text
          as="div"
          hasCapsize
          type="supporting"
          weight="medium"
          maxLines={1}
          hasTruncateTooltip={false}
          style={{flex: 1, minWidth: 0}}
        >
          {getVariantTitle(variant)}
        </Text>
      </HStack>
    </Tooltip>
  )
}

export const MemoVariantCell = memo(VariantCell)
