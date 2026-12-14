import * as stylex from '@stylexjs/stylex'

export const emptyDiffViewPaneStyles = stylex.create({
  /** The next side before anything is picked: the grid cell the next pane would fill, its text centred. */
  emptyDiffViewPane: {
    gridArea: 'next-document',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.75rem',
    padding: '2rem',
    borderLeftWidth: 1,
    borderLeftStyle: 'solid',
    borderLeftColor: 'var(--card-border-color)',
    textAlign: 'center',
  },
  /** A side whose version no longer exists: its message, centred in the pane. */
  missingVersion: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    padding: '2rem',
    textAlign: 'center',
  },
})
