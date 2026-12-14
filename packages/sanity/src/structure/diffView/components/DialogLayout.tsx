import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

const styles = stylex.create({
  dialogLayout: {
    display: 'grid',
    height: 'calc(100vh - 40px)',
    minHeight: 0,
    overflow: 'hidden',
    gridTemplateAreas: `'header header'
    'previous-document next-document'`,
    gridTemplateColumns: '1fr 1fr',
    gridTemplateRows: 'min-content minmax(0, 1fr)',
  },
})

export function DialogLayout(props: ComponentProps<'div'>) {
  const {className, ...rest} = props
  return <div {...rest} className={clsx(stylex.props(styles.dialogLayout).className, className)} />
}
