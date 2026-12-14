import * as stylex from '@stylexjs/stylex'

import {Card, type CardProps} from '../../../../kit'

const styles = stylex.create({
  transparent: {
    backgroundColor: 'transparent',
  },
})

/**
 * Returns a `<Card>` without a background.
 * This is a temporary workaround to force nested Sanity UI components to adhere to a specific tone (and bypass color mixing).
 *
 * TODO: consider exposing an unstable prop in Sanity UI to facilitate this.
 */
export function TransparentCard(props: CardProps) {
  const {xstyle, ...rest} = props

  return <Card {...rest} xstyle={[styles.transparent, xstyle]} />
}
