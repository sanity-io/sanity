import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {Flex} from '../../kit'

const styles = stylex.create({
  spacer: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '0%',
    minWidth: 0,
  },
  innerBox: {
    // `AVATAR_SIZE`: StyleX only takes values written in the file or in a `.stylex.ts` file
    height: 25,
    minWidth: 23,
    verticalAlign: 'top',
  },
})

/** Takes the room in front of the avatars, so they sit at the end of the row. */
export function Spacer() {
  return <div {...stylex.props(styles.spacer)} />
}

export function InnerBox(props: ComponentProps<typeof Flex>) {
  const {xstyle, ...rest} = props
  return <Flex {...rest} xstyle={[styles.innerBox, xstyle]} />
}
