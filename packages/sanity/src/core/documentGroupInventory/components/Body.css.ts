import {css, keyframes} from '#styled-system/css'

/**
 * Lifts the bottom fade once the list is scrolled to its end: a solid second mask layer grows from
 * the bottom edge to cover the fade. (Animating the gradient's end colour through a registered
 * custom property would need an `@property` rule, which Panda cannot emit.)
 */
const liftEndFade = keyframes({
  '0%, 98%': {maskSize: '100% 100%, 100% 0'},
  '100%': {maskSize: '100% 100%, 100% var(--mask-size)'},
})

export const body = css({
  'flex': '1 1 auto',
  'minBlockSize': 0,
  'overflowX': 'clip',
  'overflowY': 'auto',
  'overscrollBehavior': 'contain',
  '--mask-size': '3rem',
  'maskImage':
    'linear-gradient(#000 calc(100% - var(--mask-size)), transparent), linear-gradient(#000, #000)',
  'maskPosition': '0 0, 0 100%',
  'maskRepeat': 'no-repeat',
  'maskSize': '100% 100%, 100% 0',
  'animationName': liftEndFade,
  'animationTimeline': 'scroll(self y)',

  /*
   * Select mode: once any version is checked, every selection checkbox shows, so the selection
   * can grow without hunting for hidden boxes. Unchecking the last one, or Clear, hides them.
   */
  '&:has(.selection-checkbox input:is(:checked, :indeterminate)) .selection-checkbox': {
    visibility: 'visible',
  },

  '[data-document-group-inventory-scroll="ancestor"] &': {
    overflowY: 'visible',
    overscrollBehavior: 'auto',
    maskImage: 'none',
    animation: 'none',
  },
})
