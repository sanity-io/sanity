import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

const styles = stylex.create({
  scroller: {
    position: 'relative',
    height: '100%',
    overflow: 'auto',
    scrollBehavior: 'smooth',
    scrollbarWidth: 'var(--scrollbar-width)',
    overscrollBehavior: 'contain',
    willChange: 'scroll-position',
  },
})

export function Scroller(props: ComponentProps<'div'>) {
  const {className, ...rest} = props
  return <div {...rest} className={clsx(stylex.props(styles.scroller).className, className)} />
}
