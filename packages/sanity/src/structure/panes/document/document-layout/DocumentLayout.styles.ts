import * as stylex from '@stylexjs/stylex'

const styles = stylex.create({
  changeConnectorRoot: {
    display: 'flex',
    flex: 1,
    flexDirection: 'column',
    minHeight: 0,
    minWidth: 0,
  },
})

/**
 * The class of the change connector root, for `test/browser/TestWrapper.tsx`, which mirrors
 * `StyledChangeConnectorRoot` of `DocumentLayout.tsx` and imports it from here.
 */
export const changeConnectorRoot = stylex.props(styles.changeConnectorRoot).className ?? ''
