import * as stylex from '@stylexjs/stylex'

export const paneLayoutStyles = stylex.create({
  root: {
    transitionProperty: 'opacity',
    transitionDuration: '200ms',
    position: 'relative',
    zIndex: 1,
    paddingLeft: 'env(safe-area-inset-left)',
    paddingRight: 'env(safe-area-inset-right)',
    opacity: 0,
  },
  flex: {
    display: {'default': 'flex', ':where([hidden])': 'none'},
  },
  scrollable: {
    overflow: 'auto',
  },
  mounted: {
    opacity: 1,
  },
  resizing: {
    pointerEvents: 'none',
  },
})
