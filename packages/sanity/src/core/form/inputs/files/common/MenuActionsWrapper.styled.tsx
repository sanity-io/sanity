import {HStack} from '@astryxdesign/core/HStack'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

const styles = stylex.create({
  root: {
    position: 'absolute',
    right: 0,
    top: 0,
  },
})

/** The actions menu of a file or image input, in the top end corner of the preview. */
export function MenuActionsWrapper(props: Omit<ComponentProps<typeof HStack>, 'xstyle'>) {
  return <HStack {...props} xstyle={styles.root} />
}
