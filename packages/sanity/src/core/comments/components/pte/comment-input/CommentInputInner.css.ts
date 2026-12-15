import {css} from '#styled-system/css'

export const editableWrap = css({
  maxHeight: '20vh',
  overflowY: 'auto',
})

export const buttonDivider = css({
  '&&': {
    height: '20px',
    width: '1px',
  },
})

// `Card` sets a radius, a box shadow and a background of its own
export const rootCard = css({
  '--input-box-shadow':
    'inset 0 0 0 {sizes.size.border-width} {colors.input.default.enabled.border}',

  '&&': {
    borderRadius: '{radii.2}',
    boxShadow: 'var(--input-box-shadow)',
  },

  '&&:not([data-expand-on-focus="false"], :focus-within)': {
    backgroundColor: 'transparent',
    boxShadow: 'unset',
  },

  '&[data-focused="true"]:focus-within': {
    '& [data-ui="CommentInputEditableWrap"]': {
      minHeight: '1em',
    },

    '--input-box-shadow': 'inset 0 0 0 {sizes.size.border-width} var(--card-focus-ring-color)',
  },

  '&:focus-within [data-ui="CommentInputEditableWrap"]': {
    minHeight: '1em',
  },

  '&[data-expand-on-focus="false"] [data-ui="CommentInputEditableWrap"]': {
    minHeight: '1em',
  },

  '&[data-expand-on-focus="true"]': {
    '& [data-ui="CommentInputActions"]:not([hidden])': {
      display: 'none',
    },

    '&:focus-within [data-ui="CommentInputActions"]': {
      display: 'flex',
    },
  },

  '&:hover': {
    '--input-box-shadow':
      'inset 0 0 0 {sizes.size.border-width} {colors.input.default.hovered.border}',
  },
})

export const avatarContainer = css({
  minHeight: '{sizes.size.avatar.1}',
  display: 'flex',
  alignItems: 'center',
})
