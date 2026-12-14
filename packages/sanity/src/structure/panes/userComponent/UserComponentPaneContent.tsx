import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {Box} from '../../../kit'
import {usePane} from '../../components/pane/usePane'

const styles = stylex.create({
  root: {
    position: 'relative',
  },
})

interface UserComponentPaneContentProps {
  children: ReactNode
}

export function UserComponentPaneContent(props: UserComponentPaneContentProps) {
  const {children} = props
  const {collapsed} = usePane()

  return (
    <Box xstyle={styles.root} hidden={collapsed} height="100%" overflow="auto">
      {children}
    </Box>
  )
}
