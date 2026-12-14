import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {sx} from '../../../../kit/sx'

const styles = stylex.create({
  changeListWrapper: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
  },
})

export function ChangeListWrapper(props: ComponentProps<'div'>) {
  const {className, style, ...rest} = props

  return <div {...rest} {...sx(styles.changeListWrapper, className, style)} />
}
