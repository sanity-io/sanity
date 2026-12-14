import * as stylex from '@stylexjs/stylex'

export const paneFooterStyles = stylex.create({
  root: {
    position: 'sticky',
    bottom: 0,
  },
  card: {
    paddingBottom: 'env(safe-area-inset-bottom)',
  },
})
