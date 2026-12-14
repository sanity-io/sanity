import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

const BORDER = 'var(--pte-block-border, var(--card-border-color))'

const overlay = {
  pointerEvents: 'none',
  content: '""',
  position: 'absolute',
  top: `calc(-1 * ${primitives['--sanity-space-1']})`,
  bottom: `calc(-1 * ${primitives['--sanity-space-1']})`,
  left: `calc(-1 * ${primitives['--sanity-space-1']})`,
  right: `calc(-1 * ${primitives['--sanity-space-1']})`,
  borderRadius: primitives['--sanity-radius-2'],
} as const

export const styles = stylex.create({
  root: {
    boxShadow: `0 0 0 1px ${BORDER}`,
    borderRadius: primitives['--sanity-radius-1'],
    flex: 1,
    pointerEvents: 'all',
    position: 'relative',
  },
  focused: {
    '--pte-block-border': 'var(--card-focus-ring-color)',
  },
  hoverDefault: {
    '--pte-block-border': {
      'default': null,
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-input-default-hovered-border'],
      },
    },
  },
  hoverWarning: {
    '--pte-block-border': {
      'default': null,
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-caution-hovered-border'],
      },
    },
  },
  hoverInvalid: {
    '--pte-block-border': {
      'default': null,
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-input-invalid-hovered-border'],
      },
    },
  },
  overlayMarkers: {
    '::after': {
      ...overlay,
      backgroundColor: `light-dark(${primitives['--sanity-palette-purple-50']}, ${primitives['--sanity-palette-purple-950']})`,
    },
  },
  overlayWarning: {
    '::after': {
      ...overlay,
      backgroundColor: semantic['--sanity-color-selectable-caution-hovered-bg'],
    },
  },
  overlayInvalid: {
    '::after': {
      ...overlay,
      backgroundColor: semantic['--sanity-color-input-invalid-enabled-bg'],
    },
  },
  overlayMultiply: {
    '::after': {mixBlendMode: 'multiply'},
  },
  overlayScreen: {
    '::after': {mixBlendMode: 'screen'},
  },
  container: {
    minHeight: 0,
    minWidth: 0,
    display: 'block',
    position: 'relative',
    width: '100%',
    userSelect: 'none',
    pointerEvents: 'all',
  },
  outer: {
    minHeight: 0,
    minWidth: 0,
  },
  row: {
    minHeight: 0,
    minWidth: 0,
    display: 'flex',
    paddingBottom: primitives['--sanity-space-1'],
    marginBlock: primitives['--sanity-space-3'],
  },
  grow: {
    minHeight: 0,
    minWidth: 0,
    flexBasis: '0%',
    flexGrow: 1,
  },
  changeIndicatorWrapper: {
    position: 'absolute',
    width: primitives['--sanity-space-2'],
    right: 0,
    top: 0,
    bottom: 0,
    paddingLeft: primitives['--sanity-space-1'],
    paddingRight: primitives['--sanity-space-2'],
    userSelect: 'none',
  },
  changeIndicatorDebug: {
    borderColor: 'red',
    borderStyle: 'solid',
    borderWidth: 1,
  },
  changeIndicatorHidden: {
    display: 'none',
  },
  blockActionsOuter: {
    minHeight: 0,
    minWidth: 0,
    width: '25px',
    position: 'relative',
    flexShrink: 0,
    userSelect: 'none',
    marginRight: primitives['--sanity-space-3'],
  },
  blockActionsInner: {
    minHeight: 0,
    minWidth: 0,
    display: 'flex',
    position: 'absolute',
    right: 0,
  },
  tooltipBox: {
    minHeight: 0,
    minWidth: 0,
    maxWidth: '250px',
  },
})

// While the block is dragged, its actions and change bar hide and the row dims. The drag attribute
// sits on an ancestor the block does not render, so these are plain rules in a stylesheet that React
// hoists into the head once.
export const BLOCK_OBJECT_CSS = `
[data-dragged] [data-pte-block-change-indicator],
[data-dragged] [data-pte-block-actions-outer],
[data-dragged] [data-pte-block-actions-inner] {
  visibility: hidden;
}
`
