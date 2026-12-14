import {css} from '#styled-system/css'

/**
 * The button is a `label` around the file input. The input is visibly hidden but stays the
 * focusable control, so the button shows the focus ring while the input has keyboard focus.
 */
export const fileButton = css({
  '&&&&&:not([data-disabled="true"]):has(input:focus-visible)': {
    boxShadow: 'inset 0 0 0 1px var(--card-border-color), 0 0 0 2px var(--card-focus-ring-color)',
  },

  '& > input[type="file"]': {
    overflow: 'clip',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    position: 'absolute',
    minWidth: 0,
    display: 'block',
    appearance: 'none',
    padding: 0,
    margin: 0,
    border: 0,
    opacity: 0,
  },
})
