import * as stylex from '@stylexjs/stylex'

export const documentLayoutStyles = stylex.create({
  changeConnectorRoot: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '0%',
    display: 'flex',
    flexDirection: 'column',
    minHeight: 0,
    minWidth: 0,
  },
})
