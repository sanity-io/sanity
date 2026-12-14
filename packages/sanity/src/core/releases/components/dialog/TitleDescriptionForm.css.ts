import {css} from '#styled-system/css'

const textarea = css.raw({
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
  'margin': 0,
  'position': 'relative',
  'zIndex': 1,
  'display': 'block',
  'color': '{colors.input.default.enabled.fg}',
  '&::placeholder': {
    color: '{colors.input.default.enabled.placeholder}',
  },
})

export const titleTextArea = css(textarea, {
  'fontWeight': '{fontWeights.text.bold}',
  'fontSize': '{fontSizes.text.4}',
  'lineHeight': '{lineHeights.text.4}',
  'minHeight': '{lineHeights.text.4}',
  // Disables Chrome's autofill styles
  '&:-webkit-autofill, &:-webkit-autofill:hover, &:-webkit-autofill:focus, &:-webkit-autofill:active':
    {
      WebkitTextFillColor: '{colors.input.default.enabled.fg} !important',
      transition: 'background-color 5000s',
      transitionDelay: '86400s',
    },
})

export const descriptionTextArea = css(textarea, {
  fontWeight: '{fontWeights.text.regular}',
  fontSize: '{fontSizes.text.2}',
  height: 'auto',
  lineHeight: '{lineHeights.text.2}',
  maxWidth: '624px',
})
