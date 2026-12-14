import * as stylex from '@stylexjs/stylex'
import {type ComponentType} from 'react'

import {StudioCard, type StudioCardProps} from '../../../../../astryx'
import {withFocusRing} from '../../../../components/withFocusRing/withFocusRing'
import {uploadTarget} from './uploadTarget'

const styles = stylex.create({
  root: {
    height: '100%',
  },
})

function UploadCard(props: StudioCardProps) {
  return <StudioCard {...props} xstyle={styles.root} />
}

export const UploadTargetCard = withFocusRing(
  uploadTarget(UploadCard as ComponentType<StudioCardProps>),
)
