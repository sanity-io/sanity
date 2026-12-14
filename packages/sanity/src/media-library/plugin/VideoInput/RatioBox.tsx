import {Box} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {type CardTone, toneProps} from '../../../ui-components/tones/tones'
import {ratioBox} from './RatioBox.css'

type RatioBoxProps = Omit<ComponentProps<typeof Box>, 'tone'> & {
  $isPortrait?: boolean
  tone?: CardTone
}

export function RatioBox({$isPortrait, className, tone = 'default', ...rest}: RatioBoxProps) {
  const {tone: boxTone, className: toneClassName} = toneProps(tone)

  return (
    <Box
      {...rest}
      tone={boxTone}
      className={clsx(ratioBox, toneClassName, className)}
      data-portrait={$isPortrait ? '' : undefined}
    />
  )
}
