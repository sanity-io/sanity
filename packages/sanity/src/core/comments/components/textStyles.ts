import * as stylex from '@stylexjs/stylex'

/** StyleX styles for the text of the comments UI, set through a `Text`'s `xstyle`. */
export const textStyles = stylex.create({
  muted: {
    color: 'var(--card-muted-fg-color)',
  },
  breakWord: {
    wordBreak: 'break-word',
  },
  center: {
    textAlign: 'center',
  },
})
