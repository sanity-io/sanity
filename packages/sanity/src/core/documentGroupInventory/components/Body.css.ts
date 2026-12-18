import {css, keyframes} from '#styled-system/css'

// Registered as `<color>` with `@property` (`globalVars` in `packages/sanity/panda.config.ts`),
// so the keyframes below can animate it; kept under its original global name.
const endMaskColor = '--end-mask-color'

const fadeMask = keyframes({
  '0%': {
    [endMaskColor]: 'transparent',
  },
  '2%, 98%': {
    [endMaskColor]: 'transparent',
  },
  '100%': {
    [endMaskColor]: '#000',
  },
})

export const body = css({
  'flex': '1 1 auto',
  'minBlockSize': 0,
  'overflowX': 'clip',
  'overflowY': 'auto',
  'overscrollBehavior': 'contain',
  '--mask-size': '3rem',
  'maskImage': `linear-gradient(
    #000 var(--mask-size),
    #000 calc(100% - var(--mask-size)),
    var(${endMaskColor})
  )`,
  'maskPosition': '0% 0%',
  'maskRepeat': 'no-repeat',
  'maskSize': '100% 100%',
  'animationName': fadeMask,
  'animationTimeline': 'scroll(self y)',
  // Select mode: once any version is checked, every selection checkbox shows, so the selection
  // can grow without hunting for hidden boxes. Unchecking the last one, or Clear, hides them.
  '&:has(.selection-checkbox input:is(:checked, :indeterminate)) .selection-checkbox': {
    visibility: 'visible',
  },
  "[data-document-group-inventory-scroll='ancestor'] &": {
    overflowY: 'visible',
    overscrollBehavior: 'auto',
    maskImage: 'none',
    animationName: 'none',
  },
})
