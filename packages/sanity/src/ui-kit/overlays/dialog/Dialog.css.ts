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

// `Text` of size 1, semibold, with its line box trimmed to the cap height like `@sanity/ui` does:
// the box is pulled up by the ascender and descender and shifted back down by the descender.
export const headerText = css({
  'display': 'block',
  'margin': 0,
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

// An icon-only `Button` in `bleed` mode, padding 2
export const closeButton = css({
  'display': 'inline-flex',
  'alignItems': 'center',
  'justifyContent': 'center',
  'boxSizing': 'border-box',
  'margin': 0,
  'padding': '{spacing.2}',
  'border': 0,
  'borderRadius': '{radii.2}',
  'backgroundColor': '{colors.bleed.default.enabled.bg}',
  'color': '{colors.bleed.default.enabled.fg}',
  'fontSize': '{sizes.font.text.2.icon-size}',
  'lineHeight': 0,
  'cursor': 'pointer',
  'appearance': 'none',
  '& svg': {
    display: 'block',
    width: '1em',
    height: '1em',
    color: '{colors.bleed.default.enabled.icon}',
  },
  '&:hover': {
    backgroundColor: '{colors.bleed.default.hovered.bg}',
    color: '{colors.bleed.default.hovered.fg}',
  },
  '&:active': {
    backgroundColor: '{colors.bleed.default.pressed.bg}',
    color: '{colors.bleed.default.pressed.fg}',
  },
  '&:focus-visible': {
    outline: '{sizes.focus-ring.width} solid {colors.focus-ring}',
    outlineOffset: '{spacing.focus-ring.offset}',
  },
  '&:disabled': {
    backgroundColor: '{colors.bleed.default.disabled.bg}',
    color: '{colors.bleed.default.disabled.fg}',
    cursor: 'default',
  },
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
