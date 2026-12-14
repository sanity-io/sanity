import {css, keyframes} from '#styled-system/css'

const sweep = keyframes({
  from: {transform: 'translateX(-100%)'},
  to: {transform: 'translateX(100%)'},
})

export const skeleton = css({
  backgroundColor: 'var(--card-skeleton-color-from)',
  transition: 'opacity 0.2s ease-in',
})

export const skeletonHidden = css({
  '&&': {opacity: 0},
})

/** Clips the sweep to the rounded corners, which `overflow: hidden` alone does not in Safari. */
export const skeletonAnimated = css({
  '@media (prefers-reduced-motion: no-preference)': {
    'contain': 'paint',
    'WebkitMaskImage': 'linear-gradient(#fff, #fff)',
    'maskImage': 'linear-gradient(#fff, #fff)',
    '&::after': {
      animation: `${sweep} 2s ease-in-out infinite`,
      backgroundImage:
        'linear-gradient(to right, transparent, var(--card-skeleton-color-to), transparent)',
      content: '""',
      inset: 0,
      pointerEvents: 'none',
      position: 'absolute',
      willChange: 'transform',
    },
  },
})

/**
 * The height of a line of text of each size: the line height of the text style minus its ascender
 * and descender heights, which is what the box of the glyphs fills.
 */
export const textSkeletonSize = [
  css({height: '7px'}),
  css({height: '9px'}),
  css({height: '11px'}),
  css({height: '13px'}),
  css({height: '15px'}),
] as const
