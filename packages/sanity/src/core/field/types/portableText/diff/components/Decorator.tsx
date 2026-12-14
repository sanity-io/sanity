import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

const styles = stylex.create({
  root: {
    display: 'inline',
  },
  strong: {
    fontWeight: 'bold',
  },
  em: {
    fontStyle: 'italic',
  },
  underline: {
    textDecoration: 'underline',
  },
  overline: {
    textDecoration: 'overline',
  },
  strikeThrough: {
    textDecoration: 'line-through',
  },
  code: {
    backgroundColor: semantic['--sanity-color-surface-default-muted-bg'],
    fontFamily: primitives['--sanity-font-family-mono'],
  },
})

function getDecorationStyle(decoration: string) {
  switch (decoration) {
    case 'strong':
      return styles.strong
    case 'em':
      return styles.em
    case 'underline':
      return styles.underline
    case 'overline':
      return styles.overline
    case 'strike-through':
      return styles.strikeThrough
    case 'code':
      return styles.code
    default:
      return null
  }
}

export function Decorator({mark, children}: {mark: string; children: React.JSX.Element}) {
  return <span {...stylex.props(styles.root, getDecorationStyle(mark))}>{children}</span>
}
