import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

const styles = stylex.create({
  thing: {
    backgroundColor: semantic['--sanity-color-surface-caution-bg'],
    boxSizing: 'border-box',
    color: semantic['--sanity-color-surface-caution-fg'],
    height: '100%',
    padding: 20,
  },
})

export function StyledTestView() {
  return (
    <div key="test" {...stylex.props(styles.thing)}>
      Styled with <code>StyleX</code>
    </div>
  )
}
