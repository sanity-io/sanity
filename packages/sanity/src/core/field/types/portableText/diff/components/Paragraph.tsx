import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

const styles = stylex.create({
  // This can contain nested <div> elements, so it's not rendered as a <p> element
  styledParagraph: {
    textTransform: 'none',
    whiteSpace: 'wrap',
    overflowWrap: 'break-word',
    margin: 0,
  },
})

export function Paragraph({children}: {children: ReactNode}): React.JSX.Element {
  return <div {...stylex.props(styles.styledParagraph)}>{children}</div>
}
