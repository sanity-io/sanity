import {Inline} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {sx} from '../../../../../kit/sx'

const styles = stylex.create({
  menuActionsWrapper: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
})

export function MenuActionsWrapper(props: ComponentProps<typeof Inline>) {
  const {className, style, ...rest} = props
  return <Inline {...rest} {...sx(styles.menuActionsWrapper, className, style)} />
}
