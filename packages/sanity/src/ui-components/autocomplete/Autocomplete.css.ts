import {css} from '#styled-system/css'

/** The root: the field, and the results popover that is positioned against it. */
export const autocomplete = css({
  position: 'relative',
})

export const field = css({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
})

export const input = css({
  width: '100%',
})

/** The input reserves room for the icon at its start. */
export const inputWithIcon = css({
  paddingInlineStart: '32px',
})

/** The input reserves room for the buttons at its end: `--autocomplete-end-slots` of 28px. */
export const inputWithEndSlots = css({
  paddingInlineEnd: 'calc(var(--autocomplete-end-slots, 0) * 28px + 4px)',
})

export const startAdornment = css({
  position: 'absolute',
  insetInlineStart: '8px',
  top: '50%',
  translate: '0 -50%',
  display: 'flex',
  pointerEvents: 'none',
  color: 'var(--card-icon-color)',
})

export const endAdornments = css({
  position: 'absolute',
  insetInlineEnd: '2px',
  top: '50%',
  translate: '0 -50%',
  display: 'flex',
  alignItems: 'center',
})

export const results = css({
  padding: '4px',
})

export const resultsList = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
  listStyle: 'none',
  margin: 0,
  padding: 0,
})

export const defaultOption = css({
  'display': 'block',
  'width': '100%',
  'padding': '12px',
  'borderRadius': 'var(--sui-radius-2)',
  'textAlign': 'start',
  'cursor': 'pointer',
  'overflow': 'hidden',
  'textOverflow': 'ellipsis',
  'whiteSpace': 'nowrap',
  '&:hover, &:focus-visible, &[aria-selected="true"]': {
    backgroundColor: 'var(--card-muted-bg-color)',
  },
})
