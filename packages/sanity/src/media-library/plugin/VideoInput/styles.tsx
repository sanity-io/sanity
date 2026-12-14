import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {Card} from '../../../kit'

const styles = stylex.create({
  ratioBox: {
    position: 'relative',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    minHeight: '3.75rem',
    aspectRatio: 'var(--aspect-ratio)',
  },
  // Only portrait videos (aspect ratio < 0.75) are constrained in height
  portrait: {
    maxHeight: '30dvh',
  },
})

export function RatioBox(props: ComponentProps<typeof Card> & {$isPortrait?: boolean}) {
  const {$isPortrait, xstyle, ...rest} = props
  return <Card {...rest} xstyle={[styles.ratioBox, $isPortrait && styles.portrait, xstyle]} />
}
