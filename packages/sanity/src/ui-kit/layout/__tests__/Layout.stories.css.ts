import {css} from '#styled-system/css'

/** A caption in the muted foreground of the surface it sits on */
export const caption = css({
  color: 'var(--card-muted-fg-color)',
  fontSize: '{fontSizes.label.2}',
  lineHeight: '{lineHeights.label.2}',
  fontWeight: '{fontWeights.label.regular}',
  letterSpacing: '{letterSpacings.label.2}',
  textTransform: 'uppercase',
})

/** A filled cell, to see the space around and between boxes */
export const cell = css({
  backgroundColor: 'var(--card-muted-bg-color)',
  border: '{sizes.size.border-width} solid var(--card-border-color)',
  borderRadius: '{radii.2}',
  color: 'var(--card-fg-color)',
  fontSize: '{fontSizes.text.1}',
  lineHeight: '{lineHeights.text.1}',
  padding: '{spacing.2}',
})

/** The button of a button Card: text that fills the Card */
export const label = css({
  fontSize: '{fontSizes.text.1}',
  lineHeight: '{lineHeights.text.1}',
  fontWeight: '{fontWeights.text.medium}',
})
