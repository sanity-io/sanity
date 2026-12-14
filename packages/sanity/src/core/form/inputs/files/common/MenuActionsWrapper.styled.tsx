import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {Inline} from '../../../../../kit'

const styles = stylex.create({
  menuActionsWrapper: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
})

export function MenuActionsWrapper(props: ComponentProps<typeof Inline>) {
  const {xstyle, ...rest} = props
  return <Inline {...rest} xstyle={[styles.menuActionsWrapper, xstyle]} />
}
