import {css} from '#styled-system/css'

export const editableWrap = css({
  '&&': {
    maxHeight: '20vh',
    overflowY: 'auto',
  },
})

export const buttonDivider = css({
  flexShrink: 0,
  height: '20px',
  width: '1px',
  backgroundColor: 'var(--card-border-color)',
})

export const avatarContainer = css({
  display: 'flex',
  alignItems: 'center',
  minHeight: '25px',
})

/**
 * The input's surface: a 1px inset border that follows the input colours of the shared theme, the
 * focus ring while the editor has focus, and no surface at all while the input is collapsed.
 */
export const rootCard = css({
  '&&': {
    '--input-box-shadow': 'inset 0 0 0 1px var(--sanity-color-input-default-enabled-border)',
    'borderRadius': 'var(--sui-radius-2)',
    'boxShadow': 'var(--input-box-shadow)',
  },

  '&&:not([data-expand-on-focus="false"], :focus-within)': {
    background: 'transparent',
    boxShadow: 'unset',
  },

  '&&[data-focused="true"]:focus-within': {
    '--input-box-shadow': 'inset 0 0 0 1px var(--card-focus-ring-color)',
  },

  '&&:focus-within [data-ui="CommentInputEditableWrap"], &&[data-expand-on-focus="false"] [data-ui="CommentInputEditableWrap"]':
    {
      minHeight: '1em',
    },

  '&&[data-expand-on-focus="true"]': {
    '& [data-ui="CommentInputActions"]:not([hidden])': {
      display: 'none',
    },
    '&:focus-within [data-ui="CommentInputActions"]': {
      display: 'flex',
    },
  },

  '&&:hover': {
    '--input-box-shadow': 'inset 0 0 0 1px var(--sanity-color-input-default-hovered-border)',
  },
})
