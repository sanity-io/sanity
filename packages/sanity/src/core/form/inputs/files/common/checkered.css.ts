import {css} from '#styled-system/css'

/** The checkered background behind transparent images, like `@sanity/ui` 4's `__unstable_checkered`. */
export const checkered = css({
  backgroundImage:
    'repeating-conic-gradient(var(--card-bg-color) 0% 25%, var(--card-muted-bg-color) 0% 50%)',
  backgroundPosition: '50% 50%',
  backgroundSize: 'var(--sui-space-3) var(--sui-space-3)',
})
