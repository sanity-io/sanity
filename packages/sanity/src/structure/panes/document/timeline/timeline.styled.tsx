import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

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
  rootVisible: {
    opacity: 1,
    pointerEvents: 'auto',
  },
})

export function ListWrapper({
  $maxHeight,
  ...props
}: Omit<ComponentProps<typeof VStack>, 'xstyle'> & {$maxHeight: string}) {
  return <VStack {...props} xstyle={styles.list($maxHeight)} />
}

export function Root({
  $visible,
  ...props
}: Omit<ComponentProps<typeof VStack>, 'xstyle'> & {$visible?: boolean}) {
  return <VStack {...props} xstyle={[styles.root, $visible && styles.rootVisible]} />
}
