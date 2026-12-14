import {CloseIcon} from '@sanity/icons/Close'
import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

const styles = stylex.create({
  icon: {
    transform: 'scale(0.65)',
  },
})

/**
 * The × of the clear control of the perspective chips, at the scale of the navbar chips, which the
 * document header pills match.
 *
 * @internal
 */
export function ClearPerspectiveIcon(props: ComponentProps<typeof CloseIcon>) {
  const {className, ...rest} = props
  return <CloseIcon {...rest} className={clsx(stylex.props(styles.icon).className, className)} />
}
