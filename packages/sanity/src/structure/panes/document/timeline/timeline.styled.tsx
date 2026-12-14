import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {Box, Flex} from '../../../../kit'

const styles = stylex.create({
  list: (maxHeight: string) => ({
    maxHeight,
    minWidth: 244,
  }),
  root: {
    opacity: 0,
    pointerEvents: 'none',
    transitionDuration: '0.2s',
    transitionProperty: 'opacity',
  },
  visible: {
    opacity: 1,
    pointerEvents: 'auto',
  },
})

export function ListWrapper(props: ComponentProps<typeof Flex> & {$maxHeight: string}) {
  const {$maxHeight, ...rest} = props
  return <Flex {...rest} xstyle={styles.list($maxHeight)} />
}

export function Root(props: ComponentProps<typeof Box> & {$visible?: boolean}) {
  const {$visible, ...rest} = props
  return <Box {...rest} xstyle={[styles.root, $visible && styles.visible]} />
}
