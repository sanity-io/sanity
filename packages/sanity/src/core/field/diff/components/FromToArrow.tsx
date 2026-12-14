import {Icon} from '@astryxdesign/core/Icon'
import {ArrowDownIcon} from '@sanity/icons/ArrowDown'
import {ArrowRightIcon} from '@sanity/icons/ArrowRight'
import {type CSSProperties} from 'react'

import {mutedStyles} from '../../../form/inputs/arrays/common/typography'

/** @internal */
export type FromToArrowDirection = 'down' | 'right'

const arrowComponents = {
  down: ArrowDownIcon,
  right: ArrowRightIcon,
}

/** @internal */
export interface FromToArrowProps {
  direction?: FromToArrowDirection
  align?: CSSProperties['textAlign']
}

/** @internal */
export function FromToArrow(props: FromToArrowProps) {
  const {direction = 'right', align} = props
  const ArrowComponent = arrowComponents[direction]
  const icon = <Icon color="inherit" icon={ArrowComponent} size="md" xstyle={mutedStyles.text} />

  if (!align) {
    return icon
  }

  return <div style={{textAlign: align}}>{icon}</div>
}
