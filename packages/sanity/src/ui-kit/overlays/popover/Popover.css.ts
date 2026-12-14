import {css} from '#styled-system/css'

// The positioned element of a popover. Base UI writes its position and the `--available-*` and
// `--anchor-*` variables on it.
export const positioner = css({
  '&[data-anchor-hidden], &[data-reference-hidden]': {
    visibility: 'hidden',
    pointerEvents: 'none',
  },
})

// A popover with no reference is not positioned by Base UI: it is the floating element, placed by
// the `style` of the caller (`bottom`, `left`, …)
export const unanchored = css({
  position: 'absolute',
})

export const popup = css({
  display: 'flex',
  flexDirection: 'column',
  width: 'max-content',
  minWidth: 'min-content',
})

// `constrainSize`, and `preventOverflow`, keep the popover inside its boundary. The margins
// (`__unstable_margins`) are taken off the available room through `--kit-popover-margin-x/y`.
export const popupConstrained = css({
  maxWidth: 'calc(var(--available-width) - var(--kit-popover-margin-x, 0px))',
  maxHeight: 'calc(var(--available-height) - var(--kit-popover-margin-y, 0px))',
})

// `matchReferenceWidth`: the popover is as wide as its reference, and no wider than the room
export const popupMatchWidth = css({
  '&&': {
    width: 'var(--anchor-width)',
  },
})

// A popover that is not constrained still must not outgrow the viewport it is shown in
export const popupUnconstrained = css({
  maxWidth: '100vw',
})

// The overlay of a `modal` popover: it blocks pointer interaction with everything beneath it
export const modalOverlay = css({
  position: 'fixed',
  inset: 0,
  width: '100vw',
  height: '100vh',
})
