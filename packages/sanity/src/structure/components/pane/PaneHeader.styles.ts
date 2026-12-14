import {components} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

export const paneHeaderStyles = stylex.create({
  root: {
    lineHeight: 0,
    position: 'sticky',
    top: 0,
  },
  borderLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -1,
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: 'var(--card-border-color)',
    opacity: 1,
  },
  layout: {
    transformOrigin: `calc(${components['--sanity-pane-header-height']} / 2)`,
  },
  layoutCollapsed: {
    transform: 'rotate(90deg)',
  },
  titleCard: {
    minWidth: 0,
  },
  titleSkeleton: {
    width: '66%',
    maxWidth: 175,
  },
  titleText: {
    cursor: 'default',
    outline: 'none',
    minWidth: 0,
  },
})
