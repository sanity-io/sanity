import * as stylex from '@stylexjs/stylex'
import {type RefAttributes} from 'react'

import {StudioCard} from '../../../../astryx'

export interface IframeProps {
  src: string
  hidden?: boolean
}

const styles = stylex.create({
  card: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflow: 'hidden',
    width: '100%',
  },
  hidden: {
    display: 'none',
  },
  iframe: {
    borderStyle: 'none',
    flexGrow: 1,
    height: '100%',
    margin: 0,
    overflow: 'hidden',
    padding: 0,
    width: '100%',
  },
})

export function Iframe(props: IframeProps & RefAttributes<HTMLIFrameElement>) {
  const {ref: forwardedRef, src, hidden} = props
  return (
    <StudioCard xstyle={[styles.card, hidden && styles.hidden]}>
      <iframe
        {...stylex.props(styles.iframe)}
        ref={forwardedRef}
        src={src}
        // Media Library runs on another origin. Without this, the browser's
        // permissions policy blocks navigator.clipboard.writeText in the frame,
        // so "copy link" and other copy actions fail silently.
        allow="clipboard-write"
      />
    </StudioCard>
  )
}
