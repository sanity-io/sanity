import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

/**
 * Declares the custom properties that control the form gutter: none by default, and the gutter's
 * size and gap on an element with `data-gutter="true"`.
 */
export const formGutterStyles = stylex.create({
  vars: {
    '--formGutterSize': {
      'default': '0px',
      ':is([data-gutter="true"])': primitives['--sanity-space-4'],
    },
    '--formGutterGap': {
      'default': '0px',
      ':is([data-gutter="true"])': primitives['--sanity-space-3'],
    },
  },
})
