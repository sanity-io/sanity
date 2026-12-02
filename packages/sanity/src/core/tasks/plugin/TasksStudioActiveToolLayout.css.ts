import {keyframes, viewTransition} from '#styled-system/css'

const fadeIn = keyframes({
  from: {opacity: 0},
  to: {opacity: 1},
})

/** The view transition class the sidebar enters with */
export const sidebarEnter = viewTransition({
  new: {
    'animation': `${fadeIn} 0.2s ease-out both`,
    '@media (prefers-reduced-motion: reduce)': {
      animation: 'none',
    },
  },
})
