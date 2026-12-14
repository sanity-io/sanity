import {css, keyframes} from '#styled-system/css'

// The viewport is fixed to the bottom right of the window. It lets clicks through, and each toast
// takes them back. Padding and gap come from the `padding*` and `gap` props of `ToastProvider`
// (the props engine), the z-index from the layer it sits in.
export const viewport = css({
  position: 'fixed',
  // `--kit-toast-offset` lifts the viewport above the one of `@sanity/ui` v4 while both are mounted
  // (`useLegacyToastOffset`)
  bottom: 'var(--kit-toast-offset, 0px)',
  right: 0,
  boxSizing: 'border-box',
  display: 'grid',
  gridTemplateColumns: 'repeat(1, minmax(0, 1fr))',
  width: '100%',
  maxWidth: '420px',
  margin: 0,
  pointerEvents: 'none',
  outline: 'none',
})

const progress = keyframes({
  from: {transform: 'scaleX(0)'},
  to: {transform: 'scaleX(1)'},
})

// A toast is a card in the colours of its status. The `--card-*` variables of the tone come from
// `theme/tones.css.ts` (`ToastRenderer` picks the tone of the status), the close button and the
// loading bar take their colours from the `--toast-*` variables of `toastStatus` below.
export const toastBase = css({
  'position': 'relative',
  'boxSizing': 'border-box',
  'overflow': 'clip',
  'width': '100%',
  'pointerEvents': 'auto',
  'outline': 'none',
  'backgroundColor': 'var(--card-bg-color)',
  'color': 'var(--card-fg-color)',
  'borderRadius': '{radii.3}',
  'boxShadow': '{shadows.elevation.2}',
  'fontFamily': '{fonts.sans}',
  'transitionProperty': 'opacity, transform',
  'transitionDuration': '{durations.slow}',
  'transitionTimingFunction': '{easings.spring}',
  '&[data-starting-style]': {
    opacity: 0,
    transform: 'translateY(32px) scale(0.5)',
  },
  '&[data-ending-style]': {
    opacity: 0,
    transform: 'scale(0.75)',
  },
  '@media (prefers-reduced-motion: reduce)': {
    transitionDuration: '0s',
  },
})

export const toastStatus = {
  info: css({
    '--toast-bar-color': '{colors.solid.default.enabled.bg}',
    '--toast-close-fg': '{colors.bleed.default.enabled.icon}',
    '--toast-close-bg': 'transparent',
    '--toast-close-hovered-fg': '{colors.bleed.default.hovered.icon}',
    '--toast-close-hovered-bg': '{colors.surface.transparent.muted-bg}',
    '--toast-close-pressed-fg': '{colors.bleed.default.pressed.icon}',
    '--toast-close-pressed-bg': '{colors.bleed.default.pressed.bg}',
  }),
  default: css({
    '--toast-bar-color': '{colors.solid.default.enabled.bg}',
    '--toast-close-fg': '{colors.bleed.default.enabled.icon}',
    '--toast-close-bg': 'transparent',
    '--toast-close-hovered-fg': '{colors.bleed.default.hovered.icon}',
    '--toast-close-hovered-bg': '{colors.surface.default.muted-bg}',
    '--toast-close-pressed-fg': '{colors.bleed.default.pressed.icon}',
    '--toast-close-pressed-bg': '{colors.bleed.default.pressed.bg}',
  }),
  success: css({
    '--toast-bar-color': '{colors.solid.positive.enabled.bg}',
    '--toast-close-fg': '{colors.bleed.positive.enabled.icon}',
    '--toast-close-bg': 'transparent',
    '--toast-close-hovered-fg': '{colors.bleed.positive.hovered.icon}',
    '--toast-close-hovered-bg': '{colors.surface.positive.muted-bg}',
    '--toast-close-pressed-fg': '{colors.bleed.positive.pressed.icon}',
    '--toast-close-pressed-bg': '{colors.bleed.positive.pressed.bg}',
  }),
  warning: css({
    '--toast-bar-color': '{colors.solid.caution.enabled.bg}',
    '--toast-close-fg': '{colors.bleed.caution.enabled.icon}',
    '--toast-close-bg': 'transparent',
    '--toast-close-hovered-fg': '{colors.bleed.caution.hovered.icon}',
    '--toast-close-hovered-bg': '{colors.surface.caution.muted-bg}',
    '--toast-close-pressed-fg': '{colors.bleed.caution.pressed.icon}',
    '--toast-close-pressed-bg': '{colors.bleed.caution.pressed.bg}',
  }),
  error: css({
    '--toast-bar-color': '{colors.solid.critical.enabled.bg}',
    '--toast-close-fg': '{colors.bleed.critical.enabled.icon}',
    '--toast-close-bg': 'transparent',
    '--toast-close-hovered-fg': '{colors.bleed.critical.hovered.icon}',
    '--toast-close-hovered-bg': '{colors.surface.critical.muted-bg}',
    '--toast-close-pressed-fg': '{colors.bleed.critical.pressed.icon}',
    '--toast-close-pressed-bg': '{colors.bleed.critical.pressed.bg}',
  }),
}

export const body = css({
  display: 'flex',
  alignItems: 'flex-start',
})

// The text column scrolls sideways before it grows the toast; the gap is the `Stack` gap of v4
export const content = css({
  display: 'grid',
  flex: 1,
  gap: '{spacing.3}',
  minWidth: 0,
  overflowX: 'auto',
  padding: '{spacing.3}',
})

// Both lines are trimmed to the height between the baseline and the cap height, the way v4's
// `Text` is: the `::before` and `::after` boxes pull the line box in by the font's ascender and
// descender, and the translation puts the glyphs back on the line.
const textBox = css.raw({
  'position': 'relative',
  'margin': 0,
  'padding': '1px 0',
  'fontSize': '{fontSizes.text.1}',
  'lineHeight': '{lineHeights.text.1}',
  'letterSpacing': '{letterSpacings.text.1}',
  'transform': 'translateY({sizes.font.text.1.descender})',
  '& strong': {fontWeight: '{fontWeights.text.bold}'},
  '&::before': {
    content: '""',
    display: 'block',
    height: 0,
    marginTop: 'calc(-1 * ({sizes.font.text.1.ascender} + {sizes.font.text.1.descender}) - 1px)',
  },
  '&::after': {
    content: '""',
    display: 'block',
    height: 0,
    marginBottom: '-1px',
  },
})

export const title = css(textBox, {
  fontWeight: '{fontWeights.text.medium}',
})

export const description = css(textBox, {
  color: 'var(--card-muted-fg-color)',
  fontWeight: '{fontWeights.text.regular}',
})

export const closeBox = css({
  padding: '{spacing.1}',
})

export const closeButton = css({
  'display': 'flex',
  'alignItems': 'center',
  'justifyContent': 'center',
  'boxSizing': 'border-box',
  'width': '{sizes.font.text.2.icon-size}',
  'height': '{sizes.font.text.2.icon-size}',
  'margin': 0,
  'padding': 0,
  'border': 0,
  'borderRadius': '{radii.2}',
  'backgroundColor': 'var(--toast-close-bg)',
  'color': 'var(--toast-close-fg)',
  'font': 'inherit',
  'fontSize': '{sizes.font.text.1.icon-size}',
  'cursor': 'pointer',
  'outline': 'none',
  'WebkitTapHighlightColor': 'transparent',
  '& svg': {
    display: 'block',
  },
  '@media (hover: hover)': {
    '&:hover': {
      backgroundColor: 'var(--toast-close-hovered-bg)',
      color: 'var(--toast-close-hovered-fg)',
    },
  },
  '&:active': {
    backgroundColor: 'var(--toast-close-pressed-bg)',
    color: 'var(--toast-close-pressed-fg)',
  },
  '&:focus-visible': {
    outlineColor: '{colors.focus-ring}',
    outlineOffset: '{spacing.focus-ring.offset}',
    outlineStyle: 'solid',
    outlineWidth: '{sizes.focus-ring.width}',
  },
})

// A strip at the bottom of the toast that fills while the toast is open. The delay lets the toast
// finish sliding in first (`--toast-delay`), the duration is the toast's (`--toast-duration`).
export const loadingBar = css({
  position: 'absolute',
  bottom: 0,
  left: 0,
  width: '100%',
  height: '2px',
  backgroundColor: 'var(--toast-bar-color)',
  transformOrigin: '0% 50%',
  animationName: progress,
  animationDuration: 'var(--toast-duration)',
  animationDelay: 'var(--toast-delay)',
  animationTimingFunction: 'linear',
  animationFillMode: 'both',
  pointerEvents: 'none',
})
