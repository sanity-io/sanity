import {keyframes, viewTransition} from '#styled-system/css'

const enter = keyframes({
  from: {opacity: 0, scale: '0.95'},
  to: {opacity: 1, scale: '1'},
})

/** The view transition class the panel enters with */
export const panelEnter = viewTransition({
  new: {
    'animation': `${enter} 0.2s ease-out both`,
    '@media (prefers-reduced-motion: reduce)': {
      animation: 'none',
    },
  },
})
