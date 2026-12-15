import {css} from '#styled-system/css'

/** Declares the custom properties that control the form gutter. */
export const formGutterCustomProperties = css.raw({
  '--formGutterSize': '0px',
  '--formGutterGap': '0px',
  '&[data-gutter="true"]': {
    '--formGutterSize': '{spacing.4}',
    '--formGutterGap': '{spacing.3}',
  },
})
