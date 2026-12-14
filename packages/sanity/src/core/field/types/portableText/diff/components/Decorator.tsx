import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {sx, type StyleXArg} from '../../../../../../kit/sx'

const styles = stylex.create({
  base: {
    display: 'inline',
  },
  strong: {
    fontWeight: 'bold',
  },
  em: {
    fontStyle: 'italic',
  },
  underline: {
    textDecorationLine: 'underline',
  },
  overline: {
    textDecorationLine: 'overline',
  },
  strikeThrough: {
    textDecorationLine: 'line-through',
  },
  code: {
    fontFamily: primitives['--sanity-font-family-mono'],
    backgroundColor: 'var(--card-muted-bg-color)',
  },
})

const DECORATION_STYLES: Record<string, StyleXArg> = {
  'strong': styles.strong,
  'em': styles.em,
  'underline': styles.underline,
  'overline': styles.overline,
  'strike-through': styles.strikeThrough,
  'code': styles.code,
}

export function Decorator({mark, children}: {mark: string; children: React.JSX.Element}) {
  return <span {...sx([styles.base, DECORATION_STYLES[mark]])}>{children}</span>
}
