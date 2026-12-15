import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {Card} from '../../../../../../ui-kit'
import {withFocusRing} from '../../../../components/withFocusRing/withFocusRing'
import {uploadTarget} from './uploadTarget'
import {uploadTargetCard} from './uploadTarget.css'

function StyledCard(props: ComponentProps<typeof Card>) {
  const {className, ...rest} = props
  return <Card {...rest} className={clsx(uploadTargetCard, className)} />
}

export const UploadTargetCard = withFocusRing(uploadTarget(StyledCard))
