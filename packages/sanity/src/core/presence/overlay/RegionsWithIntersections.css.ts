import {css} from '#styled-system/css'

/**
 * The in-flow children are the top sentinel, the content wrapper and the bottom sentinel. Laying
 * them out as a flex column lets the content wrapper fill the root when the root is given a
 * definite height (e.g. inside the fullscreen Portable Text editor), so `height: 100%` chains
 * through it. With an auto height root this is equivalent to normal block flow. A flex column
 * rather than a grid: a grid item's containing block is its grid area, which would pin the sticky
 * sentinels to their own 1px rows, while a flex item's is the whole container.
 */
export const rootWrapper = css({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
})

/** Wraps the overlay's children; grows to fill the root, never shrinks below its content */
export const contentWrapper = css({
  flex: '1 1 auto',
})

export const overlayWrapper = css({
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  pointerEvents: 'none',
  zIndex: 13,
})

/** Set inline by the top region from the overlay's top margin */
export const topRegionOffsetVar = '--presence-top-region-offset'

export const topRegionWrapper = css({
  overflow: 'clip',
  pointerEvents: 'none',
  position: 'sticky',
  zIndex: 100,
  flex: 'none',
  height: '1px',
  top: `var(--presence-top-region-offset, auto)`,
  backgroundColor: 'transparent',
})

export const topRegionWrapperDebug = css({
  '&&': {backgroundColor: 'red'},
})

export const middleRegionWrapper = css({
  overflow: 'clip',
  pointerEvents: 'none',
  position: 'absolute',
})

export const middleRegionWrapperDebug = css({
  '&&': {
    background: 'rgba(255, 0, 0, 0.25)',
    outline: '1px solid #00b',
    visibility: 'visible',
  },
})

export const bottomRegionWrapper = css({
  overflow: 'clip',
  pointerEvents: 'none',
  position: 'sticky',
  flex: 'none',
  bottom: '-1px',
  height: '1px',
  backgroundColor: 'transparent',
})

export const bottomRegionWrapperDebug = css({
  '&&': {backgroundColor: 'blue'},
})
