import {Box} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps, type CSSProperties} from 'react'

import {ratioBox} from './RatioBox.css'

type RatioBoxProps = ComponentProps<typeof Box> & {$ratio?: number}

const DEFAULT_RATIO = 3 / 2

export function RatioBox({$ratio = DEFAULT_RATIO, className, style, ...rest}: RatioBoxProps) {
  return (
    <Box
      {...rest}
      className={clsx(ratioBox, className)}
      style={{'--ratio-box-ratio': 1 / $ratio, ...style} as CSSProperties}
    />
  )
}
