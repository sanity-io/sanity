import {css} from '#styled-system/css'

const textArea = css.raw({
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
  'fontFamily': 'var(--sanity-font-family-sans)',
  'margin': 0,
  'position': 'relative',
  'zIndex': 1,
  'display': 'block',
  'color': 'var(--sanity-color-input-default-enabled-fg)',
  '&::placeholder': {
    color: 'var(--sanity-color-input-default-enabled-placeholder)',
  },
})

export const titleTextArea = css(textArea, {
  'fontWeight': 'var(--sanity-font-text-weight-bold)',
  'fontSize': 'var(--sanity-font-text-4-font-size)',
  'lineHeight': 'var(--sanity-font-text-4-line-height)',
  'minHeight': 'var(--sanity-font-text-4-line-height)',
  // Chrome's autofill paints its own background and text colour over the field
  '&:-webkit-autofill, &:-webkit-autofill:hover, &:-webkit-autofill:focus, &:-webkit-autofill:active':
    {
      WebkitTextFillColor: 'var(--sanity-color-input-default-enabled-fg) !important',
      transition: 'background-color 5000s',
      transitionDelay: '86400s',
    },
})

export const descriptionTextArea = css(textArea, {
  fontWeight: 'var(--sanity-font-text-weight-regular)',
  fontSize: 'var(--sanity-font-text-2-font-size)',
  lineHeight: 'var(--sanity-font-text-2-line-height)',
  height: 'auto',
  maxWidth: '624px',
})
