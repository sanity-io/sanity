import {css} from '#styled-system/css'

/**
 * The button itself. Colors come from `buttonColors`, which sets the `--card-*` variables this
 * reads for every state.
 */
export const button = css({
  '--card-focus-ring-color': '{colors.focus-ring}',
  'alignItems': 'center',
  'appearance': 'none',
  'backgroundColor': 'var(--card-bg-color)',
  'border': 0,
  'boxShadow': 'inset 0 0 0 {sizes.size.border-width} var(--card-border-color)',
  'boxSizing': 'border-box',
  'color': 'var(--card-fg-color)',
  'cursor': 'pointer',
  'display': 'inline-flex',
  'font': 'inherit',
  'margin': 0,
  'outline': 'none',
  'padding': 0,
  'position': 'relative',
  'textAlign': 'left',
  'textDecoration': 'none',
  'transition':
    'background-color {durations.fast}, border-color {durations.fast}, color {durations.fast}',
  'userSelect': 'none',
  'verticalAlign': 'top',
  'whiteSpace': 'nowrap',
  '&::-moz-focus-inner': {border: 0, padding: 0},
  '&:disabled, &[data-disabled="true"]': {cursor: 'default'},
  '&:not([data-disabled="true"]):focus-visible': {
    boxShadow:
      'inset 0 0 0 {sizes.focus-ring.width} var(--card-focus-ring-color), inset 0 0 0 2px var(--card-bg-color)',
  },
  '& > span': {
    borderRadius: 'inherit',
    display: 'block',
    flex: 1,
    minWidth: 0,
  },
})

export const buttonFill = css({width: '100%'})

/** The content row (icon, text, icon) in the padded inner box */
export const buttonRow = css({display: 'flex'})

/** The label: it may shrink below its text, which then truncates with an ellipsis, as in v4 */
export const buttonTextBox = css({display: 'block', minWidth: 0})

/** Covers the button while it is loading */
export const buttonLoading = css({
  alignItems: 'center',
  backgroundColor: 'var(--card-bg-color)',
  borderRadius: 'inherit',
  bottom: 0,
  boxShadow: 'inherit',
  display: 'flex',
  justifyContent: 'center',
  left: 0,
  position: 'absolute',
  right: 0,
  top: 0,
  zIndex: 1,
})
