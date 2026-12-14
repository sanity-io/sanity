import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {StudioCard, type StudioCardTone} from '../../../astryx'

const styles = stylex.create({
  root: {
    backgroundColor: 'transparent',
    backgroundImage: 'none',
  },
})

/**
 * Returns a `StudioCard` without a background.
 * This is a temporary workaround to force nested components to adhere to a specific tone (and bypass color mixing).
 */
export function TransparentCard(props: {children?: ReactNode; tone?: StudioCardTone}) {
  return (
    <StudioCard tone={props.tone} xstyle={styles.root}>
      {props.children}
    </StudioCard>
  )
}
