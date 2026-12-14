import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {mask} from './Body.stylex'
import {bodyMarker} from './VariantSet/VariantSet.stylex'

const fadeMask = stylex.keyframes({
  '0%': {[mask.endColor]: 'transparent'},
  '2%': {[mask.endColor]: 'transparent'},
  '98%': {[mask.endColor]: 'transparent'},
  '100%': {[mask.endColor]: '#000'},
})

const styles = stylex.create({
  body: {
    flex: '1 1 auto',
    minHeight: 0,
    overflowX: 'clip',
    overflowY: {
      'default': 'auto',
      ':is([data-document-group-inventory-scroll="ancestor"] *)': 'visible',
    },
    overscrollBehavior: {
      'default': 'contain',
      ':is([data-document-group-inventory-scroll="ancestor"] *)': 'auto',
    },
    // The list fades out at its top and bottom edges, and the bottom fade goes once the list is
    // scrolled to its end
    maskImage: {
      'default': `linear-gradient(#000 3rem, #000 calc(100% - 3rem), ${mask.endColor})`,
      ':is([data-document-group-inventory-scroll="ancestor"] *)': 'none',
    },
    maskPosition: '0% 0%',
    maskRepeat: 'no-repeat',
    maskSize: '100% 100%',
    animationName: {
      'default': fadeMask,
      ':is([data-document-group-inventory-scroll="ancestor"] *)': 'none',
    },
    animationTimeline: 'scroll(self y)',
  },
})

/**
 * The inventory's scrolling list. Once any version is checked, every selection checkbox shows (see
 * the checkbox's `visibility`), so the selection can grow without hunting for hidden boxes.
 * Unchecking the last one, or Clear, hides them.
 */
export function Body(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.body, bodyMarker)} />
}
