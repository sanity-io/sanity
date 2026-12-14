import * as stylex from '@stylexjs/stylex'
import {type CSSProperties} from 'react'

import {StudioCard, type StudioCardProps} from '../../../core/astryx'

const styles = stylex.create({
  root: {
    alignItems: 'center',
    aspectRatio: 'var(--aspect-ratio)',
    display: 'flex',
    justifyContent: 'center',
    minHeight: '3.75rem',
    position: 'relative',
    width: '100%',
  },
  // Apply max-height constraint only for portrait videos (aspect ratio < 0.75)
  portrait: {
    maxHeight: '30dvh',
  },
})

/** A box with the aspect ratio of a video, which keeps a portrait video from growing too tall. */
export function RatioBox(
  props: Omit<StudioCardProps, 'xstyle'> & {isPortrait?: boolean; aspectRatio?: number},
) {
  const {aspectRatio, isPortrait, style, ...rest} = props

  return (
    <StudioCard
      {...rest}
      style={{'--aspect-ratio': aspectRatio, ...style} as CSSProperties}
      xstyle={[styles.root, isPortrait && styles.portrait]}
    />
  )
}
