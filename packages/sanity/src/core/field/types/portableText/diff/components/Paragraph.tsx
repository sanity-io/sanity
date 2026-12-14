import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

// This can contain nested <div> elements, so it's not rendered as a <p> element
const styles = stylex.create({
  paragraph: {
    margin: 0,
    overflowWrap: 'break-word',
    textTransform: 'none',
    whiteSpace: 'wrap',
  },
})

export function Paragraph({children}: {children: ReactNode}): React.JSX.Element {
  return <div {...stylex.props(styles.paragraph)}>{children}</div>
}
