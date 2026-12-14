import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {mergeStyleXProps} from '../../form/components/mergeStyleXProps'
import {bodyMarker} from './VariantSet/markers.stylex'

const styles = stylex.create({
  root: {
    'flex': '1 1 auto',
    'minBlockSize': 0,
    'overflowX': 'clip',
    'overflowY': 'auto',
    'overscrollBehavior': 'contain',
    // Fades the end of the list while there is more to scroll to, see `BODY_CSS`
    'maskImage':
      'linear-gradient(#000 var(--mask-size), #000 calc(100% - var(--mask-size)), var(--end-mask-color))',
    'maskPosition': '0% 0%',
    'maskRepeat': 'no-repeat',
    'maskSize': '100% 100%',
    'animationName': 'inventory-fade-mask',
    'animationTimeline': 'scroll(self y)',
    '--mask-size': '3rem',
  },
})

// StyleX writes neither `@property` nor the keyframes of a custom property, and cannot match an
// ancestor that is not part of the inventory: a host that grows to fit the inventory marks itself
// with `data-document-group-inventory-scroll`, and then the page scrolls the versions, not this
// body. StyleX rules carry the specificity of several ids, so only `!important` overrides them.
const BODY_CSS = `
@property --end-mask-color {
  syntax: '<color>';
  inherits: false;
  initial-value: #000;
}
@keyframes inventory-fade-mask {
  0% { --end-mask-color: transparent; }
  2%, 98% { --end-mask-color: transparent; }
  100% { --end-mask-color: #000; }
}
[data-document-group-inventory-scroll='ancestor'] [data-inventory-body] {
  overflow-y: visible !important;
  overscroll-behavior: auto !important;
  mask-image: none !important;
  animation: none !important;
}
`

/**
 * The inventory's scrolling list of sets. Once any version is checked, every selection checkbox
 * shows (see `VariantCheckbox`), so the selection can grow without hunting for hidden boxes.
 */
export function Body({className, style, ...rest}: ComponentProps<'div'>) {
  return (
    <>
      <style href="document-group-inventory-body" precedence="default">
        {BODY_CSS}
      </style>
      <div
        {...rest}
        {...mergeStyleXProps(stylex.props(bodyMarker, styles.root), {className, style})}
        data-inventory-body=""
      />
    </>
  )
}
