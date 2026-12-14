import * as stylex from '@stylexjs/stylex'
import {type ComponentPropsWithRef} from 'react'

import {StudioCard} from '../../../astryx'

// The backgrounds are the gray 50 / 900 and the comments highlight hue's (yellow) 50 / 900 of
// `@sanity/color`, for the light and dark scheme
const styles = stylex.create({
  root: {
    backgroundColor: {
      'default': 'light-dark(#f6f6f8, #1b1d27)',
      ':is([data-active="true"])': 'light-dark(#fefae1, #271a11)',
    },
  },
})

export function ThreadCard(props: ComponentPropsWithRef<typeof StudioCard>) {
  const {xstyle, ...rest} = props
  return <StudioCard padding={3} radius={3} {...rest} xstyle={[styles.root, xstyle]} />
}
