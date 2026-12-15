import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {container} from './Container.css'

/**
 * A flex column that fills its host and lets `Body` scroll. The host must be a flex column with
 * a bounded block size (a height, or a max-height).
 */
export function Container(props: ComponentProps<'div'>) {
  const {className, ref, ...rest} = props

  return <div {...rest} className={clsx(container, className)} ref={ref} />
}
