import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {Card, Grid} from '../../../../kit'

const styles = stylex.create({
  // The negative margin removes the extra space between the tabs and the fields when inside of a grid
  nestedTabsWrapper: {
    marginBottom: `calc(${primitives['--sanity-space-5']} * -1)`,
    paddingBottom: primitives['--sanity-space-4'],
  },
  rootTabsWrapper: {
    marginBottom: 0,
    paddingBottom: primitives['--sanity-space-4'],
  },
})

export function FieldGroupTabsWrapper(props: ComponentProps<typeof Card> & {level?: number}) {
  const {level, ...rest} = props
  return <Card {...rest} xstyle={level === 0 ? styles.rootTabsWrapper : styles.nestedTabsWrapper} />
}

export function AlignedBottomGrid(props: ComponentProps<typeof Grid>) {
  return <Grid {...props} alignItems="flex-end" />
}
