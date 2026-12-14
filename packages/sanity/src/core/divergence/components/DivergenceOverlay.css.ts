import {css} from '#styled-system/css'

/**
 * Sits below the input it is anchored to, as wide as the input plus the space of step 5, and flips
 * above it when it would overflow. Browsers without anchor positioning keep it in the flow.
 */
export const divergenceOverlay = css({
  '&&': {
    inlineSize: '100%',
    marginBlockStart: 'var(--sui-space-3)',
  },
  '@supports (position-anchor: --anchor)': {
    '&&': {
      position: 'fixed',
      positionAnchor: 'var(--divergence-anchor)',
      positionArea: 'block-end span-all',
      positionTryFallbacks: 'flip-block',
      inlineSize: 'calc(anchor-size(inline) + var(--sui-space-5))',
      zIndex: 'var(--divergence-z-index)',
    },
  },
})
