import {keyframes, viewTransition} from '#styled-system/css'

const fadeIn = keyframes({
  from: {opacity: 0.2},
  to: {opacity: 1},
})

/** The view transition class the status bar enters with */
export const statusBarEnter = viewTransition({
  new: {
    'animation': `${fadeIn} 0.3s ease-out both`,
    '@media (prefers-reduced-motion: reduce)': {
      animation: 'none',
    },
  },
})
