import {css, keyframes} from '#styled-system/css'

// The viewport is fixed to the bottom right of the window. It lets clicks through, and each toast
// takes them back. Padding and gap come from the `padding*` and `gap` props of `ToastProvider`
// (the props engine), the z-index from the layer it sits in.
export const viewport = css({
  position: 'fixed',
  bottom: 0,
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

// A toast is a card in the colours of its status. The `--card-*` variables are the contract that
// the descriptions rendered inside it read, like `Card` sets them for its tone. The close button
// and the loading bar take their colours from the `--toast-*` variables.
export const toastBase = css({
  'position': 'relative',
  'boxSizing': 'border-box',
  'overflow': 'clip',
  'width': '100%',
  'paddingBottom': '1px',
  'pointerEvents': 'auto',
  'outline': 'none',
  'backgroundColor': 'var(--card-bg-color)',
  'color': 'var(--card-fg-color)',
  'borderRadius': '{radii.3}',
  'boxShadow': '{shadows.elevation.2}',
  'fontFamily': '{fonts.sans}',
  '--card-focus-ring-color': '{colors.focus-ring}',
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

export const tone = {
  info: css({
    '--card-bg-color': '{colors.surface.default.bg}',
    '--card-fg-color': '{colors.surface.default.fg}',
    '--card-border-color': '{colors.surface.default.border}',
    '--card-icon-color': '{colors.surface.default.icon}',
    '--card-muted-bg-color': '{colors.surface.default.muted-bg}',
    '--card-muted-fg-color': '{colors.surface.default.muted-fg}',
    '--card-link-color': '{colors.surface.default.link}',
    '--card-link-fg-color': '{colors.surface.default.link}',
    '--card-code-bg-color': '{colors.surface.default.code-bg}',
    '--card-code-fg-color': '{colors.surface.default.code-fg}',
    '--card-accent-fg-color': '{colors.surface.default.accent-fg}',
    '--card-backdrop-color': '{colors.surface.default.backdrop}',
    '--card-skeleton-color-from': '{colors.surface.default.skeleton-from}',
    '--card-skeleton-color-to': '{colors.surface.default.skeleton-to}',
    '--toast-bar-color': '{colors.solid.default.enabled.bg}',
    '--toast-close-fg': '{colors.bleed.default.enabled.icon}',
    '--toast-close-bg': '{colors.bleed.default.enabled.bg}',
    '--toast-close-hovered-fg': '{colors.bleed.default.hovered.icon}',
    '--toast-close-hovered-bg': '{colors.bleed.default.hovered.bg}',
    '--toast-close-pressed-fg': '{colors.bleed.default.pressed.icon}',
    '--toast-close-pressed-bg': '{colors.bleed.default.pressed.bg}',
  }),
  success: css({
    '--card-bg-color': '{colors.surface.positive.bg}',
    '--card-fg-color': '{colors.surface.positive.fg}',
    '--card-border-color': '{colors.surface.positive.border}',
    '--card-icon-color': '{colors.surface.positive.icon}',
    '--card-muted-bg-color': '{colors.surface.positive.muted-bg}',
    '--card-muted-fg-color': '{colors.surface.positive.muted-fg}',
    '--card-link-color': '{colors.surface.positive.link}',
    '--card-link-fg-color': '{colors.surface.positive.link}',
    '--card-code-bg-color': '{colors.surface.positive.code-bg}',
    '--card-code-fg-color': '{colors.surface.positive.code-fg}',
    '--card-accent-fg-color': '{colors.surface.positive.accent-fg}',
    '--card-backdrop-color': '{colors.surface.positive.backdrop}',
    '--card-skeleton-color-from': '{colors.surface.positive.skeleton-from}',
    '--card-skeleton-color-to': '{colors.surface.positive.skeleton-to}',
    '--toast-bar-color': '{colors.solid.positive.enabled.bg}',
    '--toast-close-fg': '{colors.bleed.positive.enabled.icon}',
    '--toast-close-bg': '{colors.bleed.positive.enabled.bg}',
    '--toast-close-hovered-fg': '{colors.bleed.positive.hovered.icon}',
    '--toast-close-hovered-bg': '{colors.bleed.positive.hovered.bg}',
    '--toast-close-pressed-fg': '{colors.bleed.positive.pressed.icon}',
    '--toast-close-pressed-bg': '{colors.bleed.positive.pressed.bg}',
  }),
  warning: css({
    '--card-bg-color': '{colors.surface.caution.bg}',
    '--card-fg-color': '{colors.surface.caution.fg}',
    '--card-border-color': '{colors.surface.caution.border}',
    '--card-icon-color': '{colors.surface.caution.icon}',
    '--card-muted-bg-color': '{colors.surface.caution.muted-bg}',
    '--card-muted-fg-color': '{colors.surface.caution.muted-fg}',
    '--card-link-color': '{colors.surface.caution.link}',
    '--card-link-fg-color': '{colors.surface.caution.link}',
    '--card-code-bg-color': '{colors.surface.caution.code-bg}',
    '--card-code-fg-color': '{colors.surface.caution.code-fg}',
    '--card-accent-fg-color': '{colors.surface.caution.accent-fg}',
    '--card-backdrop-color': '{colors.surface.caution.backdrop}',
    '--card-skeleton-color-from': '{colors.surface.caution.skeleton-from}',
    '--card-skeleton-color-to': '{colors.surface.caution.skeleton-to}',
    '--toast-bar-color': '{colors.solid.caution.enabled.bg}',
    '--toast-close-fg': '{colors.bleed.caution.enabled.icon}',
    '--toast-close-bg': '{colors.bleed.caution.enabled.bg}',
    '--toast-close-hovered-fg': '{colors.bleed.caution.hovered.icon}',
    '--toast-close-hovered-bg': '{colors.bleed.caution.hovered.bg}',
    '--toast-close-pressed-fg': '{colors.bleed.caution.pressed.icon}',
    '--toast-close-pressed-bg': '{colors.bleed.caution.pressed.bg}',
  }),
  error: css({
    '--card-bg-color': '{colors.surface.critical.bg}',
    '--card-fg-color': '{colors.surface.critical.fg}',
    '--card-border-color': '{colors.surface.critical.border}',
    '--card-icon-color': '{colors.surface.critical.icon}',
    '--card-muted-bg-color': '{colors.surface.critical.muted-bg}',
    '--card-muted-fg-color': '{colors.surface.critical.muted-fg}',
    '--card-link-color': '{colors.surface.critical.link}',
    '--card-link-fg-color': '{colors.surface.critical.link}',
    '--card-code-bg-color': '{colors.surface.critical.code-bg}',
    '--card-code-fg-color': '{colors.surface.critical.code-fg}',
    '--card-accent-fg-color': '{colors.surface.critical.accent-fg}',
    '--card-backdrop-color': '{colors.surface.critical.backdrop}',
    '--card-skeleton-color-from': '{colors.surface.critical.skeleton-from}',
    '--card-skeleton-color-to': '{colors.surface.critical.skeleton-to}',
    '--toast-bar-color': '{colors.solid.critical.enabled.bg}',
    '--toast-close-fg': '{colors.bleed.critical.enabled.icon}',
    '--toast-close-bg': '{colors.bleed.critical.enabled.bg}',
    '--toast-close-hovered-fg': '{colors.bleed.critical.hovered.icon}',
    '--toast-close-hovered-bg': '{colors.bleed.critical.hovered.bg}',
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
  fontSize: '{fontSizes.text.1}',
  lineHeight: '{lineHeights.text.1}',
  letterSpacing: '{letterSpacings.text.1}',
})

export const title = css({
  margin: 0,
  fontSize: 'inherit',
  fontWeight: '{fontWeights.text.medium}',
  lineHeight: 'inherit',
})

export const description = css({
  margin: 0,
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
  'margin': 0,
  'padding': '{spacing.2}',
  'border': 0,
  'borderRadius': '{radii.3}',
  'backgroundColor': 'var(--toast-close-bg)',
  'color': 'var(--toast-close-fg)',
  'font': 'inherit',
  'fontSize': '{sizes.font.text.2.icon-size}',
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
