import {Card} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

const styles = stylex.create({
  // Card sets background-color on itself
  transparentCard: {
    backgroundColor: 'transparent',
  },
})

/**
 * Returns a `<Card>` without a background.
 * This is a temporary workaround to force nested Sanity UI components to adhere to a specific tone (and bypass color mixing).
 *
 * TODO: consider exposing an unstable prop in Sanity UI to facilitate this.
 */
export function TransparentCard(props: ComponentProps<typeof Card>) {
  const {className, ...rest} = props

  return (
    <Card {...rest} className={clsx(stylex.props(styles.transparentCard).className, className)} />
  )
}
