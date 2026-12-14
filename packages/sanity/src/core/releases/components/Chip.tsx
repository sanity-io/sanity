import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {Button} from '../../../ui-components/button/Button'

const styles = stylex.create({
  container: {
    display: 'inline-flex',
  },
  chip: {
    borderRadius: '9999px',
    cursor: 'pointer',
    flex: 'none',
    transitionProperty: 'none',
  },
})

/**
 * @internal
 */
export function Chip(props: ComponentProps<typeof Button>) {
  const {className, ref, ...rest} = props
  return (
    <span {...stylex.props(styles.container)}>
      <Button
        {...rest}
        className={clsx(stylex.props(styles.chip).className, className)}
        ref={ref}
      />
    </span>
  )
}
