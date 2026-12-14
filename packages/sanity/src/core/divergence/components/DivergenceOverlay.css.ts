import {css} from '#styled-system/css'

/** Set inline by `DivergenceOverlay`: the anchor name of the input and the overlay's z-index */
export const anchorVar = '--divergence-overlay-anchor'
export const zIndexVar = '--divergence-overlay-z-index'

export const divergenceOverlay = css({
  'inlineSize': '100%',
  'marginBlockStart': '{spacing.3}',
  '@supports (position-anchor: --anchor)': {
    position: 'fixed',
    positionAnchor: `var(${anchorVar})`,
    positionArea: 'block-end span-all',
    positionTryFallbacks: 'flip-block',
    inlineSize: 'calc(anchor-size(inline) + {spacing.5})',
    zIndex: `var(${zIndexVar})`,
  },
})
