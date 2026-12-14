import {Box} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {type CardTone, toneProps} from '../../../../../../ui-components/tones/tones'
import {withFocusRing} from '../../../../components/withFocusRing/withFocusRing'
import {uploadTarget} from './uploadTarget'
import {card} from './UploadTargetCard.css'

type UploadTargetBoxProps = Omit<ComponentProps<typeof Box>, 'tone'> & {tone?: CardTone}

function UploadTargetBox({tone = 'default', className, ...props}: UploadTargetBoxProps) {
  const {tone: boxTone, className: toneClassName} = toneProps(tone)
  return (
    <Box
      {...props}
      className={clsx(card, toneClassName, className)}
      data-tone={tone}
      tone={boxTone}
    />
  )
}

export const UploadTargetCard = withFocusRing(uploadTarget(UploadTargetBox))
