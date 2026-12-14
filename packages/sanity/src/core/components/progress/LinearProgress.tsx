import {Box} from '@sanity/ui'

import {toneClassName} from '../../../ui-components/tones/tones'
import {bar} from './LinearProgress.css'

/**
 * @hidden
 * @beta
 */
export function LinearProgress(props: {
  /** Percentage */
  value: number
}) {
  const {value} = props

  return (
    <Box className={toneClassName('default')} overflow="clip" radius={5}>
      <Box className={bar} radius={5} style={{transform: `translate3d(${value - 100}%, 0, 0)`}} />
    </Box>
  )
}
