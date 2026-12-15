import {clsx} from 'clsx'
import {type ComponentProps, type CSSProperties} from 'react'

import {Box} from '../../../../../ui-kit'
import {ratioBox, ratioVar} from './RatioBox.css'

const DEFAULT_RATIO = 3 / 2

export function RatioBox(props: ComponentProps<typeof Box> & {$ratio?: number}) {
  const {$ratio = DEFAULT_RATIO, className, style, ...rest} = props
  return (
    <Box
      {...rest}
      className={clsx(ratioBox, className)}
      style={{...style, [ratioVar]: 1 / $ratio} as CSSProperties}
    />
  )
}
