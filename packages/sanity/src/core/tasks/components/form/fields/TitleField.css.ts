import {css} from '#styled-system/css'

export const root = css({
  display: 'grid',
  gridTemplateColumns: '1fr',
  paddingTop: '{spacing.3}',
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
  'fontFamily': '{fonts.sans}',
  'fontWeight': '{fontWeights.text.semibold}',
  'fontSize': '{fontSizes.text.3}',
  'lineHeight': '{lineHeights.text.3}',
  'margin': 0,
  'position': 'relative',
  'zIndex': 1,
  'display': 'block',
  'transition': 'height 500ms',
  'color': '{colors.input.default.enabled.fg}',

  // NOTE: This is a hack to disable Chrome’s autofill styles
  '&:-webkit-autofill, &:-webkit-autofill:hover, &:-webkit-autofill:focus, &:-webkit-autofill:active':
    {
      WebkitTextFillColor: 'var(--input-fg-color) !important',
      transition: 'background-color 5000s',
      transitionDelay: '86400s', // 24h
    },

  '&::placeholder': {
    color: '{colors.input.default.enabled.placeholder}',
  },
})
