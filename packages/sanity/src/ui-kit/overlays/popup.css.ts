import {css} from '#styled-system/css'

// Shared by the popup surfaces of the overlays (popover card, tooltip card, dialog card). The
// colours come from the `--card-*` variables of the surface's tone (`tone.css.ts`).
export const surface = css({
  'position': 'relative',
  'boxSizing': 'border-box',
  'backgroundColor': 'var(--card-bg-color)',
  'color': 'var(--card-fg-color)',
  'outline': 'none',
  '&[data-scheme="light"]': {colorScheme: 'light'},
  '&[data-scheme="dark"]': {colorScheme: 'dark'},
})

// A flex column that fills its parent, like `Flex direction="column" flex={1}` of `@sanity/ui`
export const column = css({
  display: 'flex',
  flexDirection: 'column',
  flex: '1',
  minWidth: 0,
  minHeight: 0,
})

// Enter and exit transition of the popups with `animate`. Base UI keeps a popup mounted until its
// exit transition has finished.
export const animated = css({
  'transformOrigin': 'var(--transform-origin)',
  'transitionProperty': 'opacity, transform',
  'transitionDuration': '{durations.base}',
  'transitionTimingFunction': '{easings.out}',
  '&[data-starting-style], &[data-ending-style]': {
    opacity: 0,
    transform: 'scale(0.95)',
  },
  '@media (prefers-reduced-motion: reduce)': {
    transitionDuration: '0s',
  },
})

// The arrow of a popover or a tooltip. Base UI sets `top` or `left` along the popup's edge and
// `data-side` on the side the popup is on; the rotation points the arrow at the reference.
export const arrow = css({
  'position': 'absolute',
  'display': 'block',
  'lineHeight': 0,
  'pointerEvents': 'none',
  '&[data-side="bottom"]': {
    top: 'calc(var(--kit-arrow-height) * -1)',
  },
  '&[data-side="top"]': {
    bottom: 'calc(var(--kit-arrow-height) * -1)',
    rotate: '180deg',
  },
  '&[data-side="left"]': {
    right:
      'calc((var(--kit-arrow-height) + (var(--kit-arrow-width) - var(--kit-arrow-height)) / 2) * -1)',
    rotate: '90deg',
  },
  '&[data-side="right"]': {
    left: 'calc((var(--kit-arrow-height) + (var(--kit-arrow-width) - var(--kit-arrow-height)) / 2) * -1)',
    rotate: '-90deg',
  },
})

export const arrowFill = css({
  fill: 'var(--card-bg-color)',
  stroke: 'var(--card-border-color)',
  strokeLinejoin: 'round',
})
