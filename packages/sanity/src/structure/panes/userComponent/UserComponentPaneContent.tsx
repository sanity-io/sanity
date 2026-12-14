import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {usePane} from '../../components/pane/usePane'

const styles = stylex.create({
  root: {
    position: 'relative',
    height: '100%',
    overflow: 'auto',
  },
})

interface UserComponentPaneContentProps {
  children: ReactNode
}

export function UserComponentPaneContent(props: UserComponentPaneContentProps) {
  const {children} = props
  const {collapsed} = usePane()

  return (
    <div {...stylex.props(styles.root)} hidden={collapsed}>
      {children}
    </div>
  )
}
