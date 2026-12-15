import {css} from '#styled-system/css'

/**
 * The cap-height trimmed text block of `@sanity/ui` v4 `Text`: `textSize` adds the size-specific
 * trim, the classes here the parts every size shares.
 */
export const textBase = css({
  'position': 'relative',
  'margin': 0,
  'padding': '1px 0',
  'fontFamily': '{fonts.sans}',
  '&::before': {content: '""', display: 'block', height: 0},
  '&::after': {content: '""', display: 'block', height: 0},
  '& > code, & > span': {display: 'block'},
  '&:not([hidden])': {display: 'block'},
  '& [data-sanity-icon]': {color: 'var(--card-icon-color)'},
})

/** The color of the text: exactly one of these is on an element */
export const textColor = {
  fg: css({color: 'var(--card-fg-color)'}),
  muted: css({color: 'var(--card-muted-fg-color)'}),
} as const

export const textOverflow = css({
  display: 'block',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
})

export const textAlign = {
  left: css({textAlign: 'left'}),
  right: css({textAlign: 'right'}),
  center: css({textAlign: 'center'}),
} as const

/** The `weight` of a text block, as `fontWeights.text.*`. */
export const textWeight = {
  regular: css({fontWeight: '{fontWeights.text.regular}'}),
  medium: css({fontWeight: '{fontWeights.text.medium}'}),
  semibold: css({fontWeight: '{fontWeights.text.semibold}'}),
  bold: css({fontWeight: '{fontWeights.text.bold}'}),
} as const

/** The weight of button text unless the button sets `textWeight` */
export const buttonTextWeight = css({fontWeight: '{fontWeights.button.font-weight}'})
