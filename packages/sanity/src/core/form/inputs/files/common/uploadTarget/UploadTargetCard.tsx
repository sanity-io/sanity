import {type ComponentProps, type ComponentType} from 'react'

import {Card} from '../../../../../../kit'
import {withFocusRing} from '../../../../components/withFocusRing/withFocusRing'
import {uploadTarget} from './uploadTarget'

type StyledCardProps = ComponentProps<typeof Card>

// `withFocusRing` sets the border radius of the focus ring and shadow through a class name, which
// competes with the card's own `radius`, so the card leaves the radius to it
function StyledCard(props: StyledCardProps) {
  const {radius: _radius, ...rest} = props
  return <Card height="stretch" {...rest} />
}

export const UploadTargetCard = withFocusRing(
  uploadTarget(StyledCard as ComponentType<StyledCardProps>),
)
