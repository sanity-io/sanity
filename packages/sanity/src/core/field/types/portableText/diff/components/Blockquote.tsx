import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

const styles = stylex.create({
  quote: {
    margin: 0,
  },
})

export function Blockquote({children}: {children: ReactNode}): React.JSX.Element {
  return (
    <div>
      <blockquote {...stylex.props(styles.quote)}>{children}</blockquote>
    </div>
  )
}
