import {css} from '#styled-system/css'

export const root = css({
  display: 'grid',
  gridTemplateColumns: '1fr',
  paddingTop: 'var(--sui-space-3)',
})

export const titleInput = css({
  'resize': 'none',
  'overflow': 'hidden',
  'appearance': 'none',
  'background': 'none',
  'border': 0,
  'padding': 0,
  'borderRadius': 0,
  'outline': 'none',
  'width': '100%',
  'boxSizing': 'border-box',
  'fontFamily': 'var(--sui-sans)',
  'fontWeight': 'var(--sanity-font-text-weight-semibold)',
  'fontSize': 'var(--sanity-font-text-3-font-size)',
  'lineHeight': 'var(--sanity-font-text-3-line-height)',
  'margin': 0,
  'position': 'relative',
  'zIndex': 1,
  'display': 'block',
  'transition': 'height 500ms',
  'color': 'var(--sanity-color-input-default-enabled-fg)',
  // NOTE: This is a hack to disable Chrome’s autofill styles
  '&:-webkit-autofill, &:-webkit-autofill:hover, &:-webkit-autofill:focus, &:-webkit-autofill:active':
    {
      WebkitTextFillColor: 'var(--input-fg-color) !important',
      transition: 'background-color 5000s',
      transitionDelay: '86400s',
    },
  '&::placeholder': {
    color: 'var(--sanity-color-input-default-enabled-placeholder)',
  },
})
