import {css} from '#styled-system/css'

// The page behind the toasts. The kit's theme provider is not part of this branch yet, so the
// story sets the scheme the semantic tokens key on (`data-scheme`) and paints the canvas itself.
export const canvas = css({
  boxSizing: 'border-box',
  minHeight: '100vh',
  padding: '{spacing.5}',
  backgroundColor: '{colors.surface.default.bg}',
  color: '{colors.surface.default.fg}',
  fontFamily: '{fonts.sans}',
  fontSize: '{fontSizes.text.1}',
  lineHeight: '{lineHeights.text.1}',
})

export const buttons = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '{spacing.3}',
})
