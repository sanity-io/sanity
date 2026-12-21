import {Card, type CardProps} from '@sanity/ui'
import {clsx} from 'clsx'

import {useFocusRing} from '../../../../components/focusRing/useFocusRing'
import {uploadTarget} from './uploadTarget'
import {styledCard} from './UploadTargetCard.css'

interface StyledCardProps extends CardProps {
  $border?: boolean
  $radius?: number
}

function StyledCard(props: StyledCardProps) {
  const {$border, $radius, className, style, ...rest} = props
  const focusRing = useFocusRing({border: $border, radius: $radius})

  return (
    <Card
      {...rest}
      className={clsx(styledCard, focusRing.className, className)}
      style={{...focusRing.style, ...style}}
    />
  )
}

export const UploadTargetCard = uploadTarget(StyledCard)
