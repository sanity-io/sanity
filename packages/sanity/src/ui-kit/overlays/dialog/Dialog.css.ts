import {css, keyframes} from '#styled-system/css'

const fadeIn = keyframes({
  from: {opacity: 0},
  to: {opacity: 1},
})

const scaleIn = keyframes({
  from: {opacity: 0, transform: 'scale(0.95)'},
  to: {opacity: 1, transform: 'scale(1)'},
})

// The root fills the container it is positioned in (`position` comes from the props engine) and
// centres the card on the backdrop.
export const root = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  inset: 0,
  boxSizing: 'border-box',
  outline: 'none',
  backgroundColor: '{colors.surface.default.backdrop}',
})

export const rootAnimated = css({
  'animation': `${fadeIn} {durations.slow} {easings.out}`,
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
  },
})

// A container of the theme's `container` scale around the card (`maxWidth` from the props engine)
export const cardContainer = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  boxSizing: 'border-box',
  width: '100%',
  height: '100%',
  marginInline: 'auto',
})

export const cardContainerAnimated = css({
  'animation': `${scaleIn} {durations.slow} {easings.out}`,
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
  },
})

export const card = css({
  display: 'flex',
  width: '100%',
  maxHeight: '100%',
  minHeight: 0,
  overflow: 'clip',
})

export const cardColumn = css({
  display: 'flex',
  flexDirection: 'column',
  flex: '1',
  width: '100%',
  minWidth: 0,
  minHeight: 0,
})

export const header = css({
  position: 'relative',
  zIndex: 2,
})

export const headerRow = css({
  display: 'flex',
  alignItems: 'flex-start',
  padding: '{spacing.3}',
})

export const headerTitle = css({
  flex: '1',
  minWidth: 0,
  padding: '{spacing.2}',
})

// `Text` of size 1, semibold, in the cap-height trimmed box of `@sanity/ui` v4: one pixel of padding,
// the line box pulled up by the ascender, the descender and the padding, and the whole box shifted
// back down by the descender, so that the glyphs sit on the top edge of the box.
export const headerText = css({
  'position': 'relative',
  'display': 'block',
  'margin': 0,
  'padding': '1px 0',
  'fontFamily': '{fonts.sans}',
  'fontSize': '{fontSizes.text.1}',
  'fontWeight': '{fontWeights.text.semibold}',
  'lineHeight': '{lineHeights.text.1}',
  'letterSpacing': '{letterSpacings.text.1}',
  'color': 'var(--card-fg-color)',
  'transform': 'translateY({sizes.font.text.1.descender})',
  '&::before': {
    content: '""',
    display: 'block',
    height: 0,
    marginTop: 'calc(({sizes.font.text.1.ascender} + {sizes.font.text.1.descender}) * -1 - 1px)',
  },
  '&::after': {
    content: '""',
    display: 'block',
    height: 0,
    marginBottom: '-1px',
  },
})

export const closeSlot = css({
  flex: 'none',
})

export const content = css({
  position: 'relative',
  zIndex: 1,
  flex: '1',
  minWidth: 0,
  minHeight: 0,
  overflow: 'auto',
  outline: 'none',
})

export const footer = css({
  position: 'relative',
  zIndex: 3,
})
